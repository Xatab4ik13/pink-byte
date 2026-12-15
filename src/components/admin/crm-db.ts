import { crmDeleteFile, crmQuery, crmUploadFile } from '@/lib/crm/crm.functions';
import type { CrmAction, CrmFilter, CrmOrder } from '@/lib/crm/query-model';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;
type Values = Record<string, unknown>;
type Failure = { message: string };
type Result<T> = { data: T | null; error: Failure | null };

/**
 * Запрос CRM к базе на нашем сервере. Собирается цепочкой, как раньше, но уходит
 * серверной функции, которая проверяет сессию сотрудника и права.
 */
class Query<T = Row[]> implements PromiseLike<Result<T>> {
  private action: CrmAction = 'select';
  private columns: string | null = '*';
  private values: Values | Values[] | undefined;
  private filters: CrmFilter[] = [];
  private sort: CrmOrder[] = [];
  private max: number | undefined;
  private skip: number | undefined;
  private one: 'single' | 'maybe' | null = null;

  constructor(private readonly table: string) {}

  select(columns = '*') { this.columns = columns; return this; }
  insert(values: Values | Values[]) { this.action = 'insert'; this.values = values; this.columns = null; return this; }
  update(values: Values) { this.action = 'update'; this.values = values; this.columns = null; return this; }
  delete() { this.action = 'delete'; this.columns = null; return this; }
  eq(column: string, value: string | number | boolean) { this.filters.push({ column, op: 'eq', value }); return this; }
  in(column: string, value: (string | number)[]) { this.filters.push({ column, op: 'in', value }); return this; }
  is(column: string, value: null) { this.filters.push({ column, op: 'is', value }); return this; }
  order(column: string, options: { ascending?: boolean; nullsFirst?: boolean } = {}) {
    this.sort.push({ column, ascending: options.ascending ?? true, ...(options.nullsFirst === undefined ? {} : { nullsFirst: options.nullsFirst }) });
    return this;
  }
  limit(count: number) { this.max = count; return this; }
  range(from: number, to: number) { this.skip = from; this.max = to - from + 1; return this; }
  single() { this.one = 'single'; return this as unknown as Query<Row>; }
  maybeSingle() { this.one = 'maybe'; return this as unknown as Query<Row>; }

  private async run(): Promise<Result<T>> {
    let answer: { rows: string | null; error: string | null };
    try {
      answer = await crmQuery({ data: {
        table: this.table, action: this.action, columns: this.columns, values: this.values,
        filters: this.filters, order: this.sort, limit: this.max, offset: this.skip,
      } });
    } catch {
      return { data: null, error: { message: 'network' } };
    }
    if (answer.error) {
      // Сессия закончилась или доступ закрыли: возвращаем на вход.
      if (answer.error === 'unauthorized' && window.location.pathname !== '/auth') window.location.assign('/auth');
      return { data: null, error: { message: answer.error } };
    }
    const found = answer.rows === null ? null : JSON.parse(answer.rows) as Row[];
    if (!this.one) return { data: found as T | null, error: null };
    const list = found ?? [];
    if (list.length > 1 || (list.length === 0 && this.one === 'single')) return { data: null, error: { message: 'not a single row' } };
    return { data: (list[0] ?? null) as T | null, error: null };
  }

  then<A = Result<T>, B = never>(
    resolve?: ((value: Result<T>) => A | PromiseLike<A>) | null, reject?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return this.run().then(resolve, reject);
  }
}

export const db = { from: (table: string) => new Query(table) };

/** Отправляет файл на сервер; он сохраняется на диске сервера и появляется в списке файлов записи. */
export async function uploadCrmFile(file: File, entity: string, entityId: string, category: string | null = null) {
  const form = new FormData();
  form.set('file', file);
  form.set('entity', entity);
  form.set('entityId', entityId);
  if (category) form.set('category', category);
  try { return (await crmUploadFile({ data: form })).ok; } catch { return false; }
}

export async function deleteCrmFile(id: string) {
  try { return (await crmDeleteFile({ data: { id } })).ok; } catch { return false; }
}

export const downloadCrmFile = (id: string) => { window.location.assign(`/api/crm-files/${id}`); };
