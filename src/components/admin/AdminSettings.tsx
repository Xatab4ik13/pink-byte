import { AdminPassword } from './AdminPassword';
import { AdminStaff } from './AdminStaff';
import { Panel } from './crm-ui';

export function AdminSettings() {
  return <div className="crm-section crm-enter">
    <div className="crm-page-heading"><div><h1>Настройки</h1><p className="crm-subtle">Доступ к CRM и смена пароля.</p></div></div>
    <div className="crm-settings-layout">
      <AdminStaff />
      <AdminPassword />
      <Panel title="Как устроена CRM">
        <p className="crm-subtle">Заявки, тендеры и холодная база это три входа. Когда человек становится клиентом, запись превращается в сделку общей воронки. После оплаты появляется проект с этапами и платежами.</p>
      </Panel>
    </div>
  </div>;
}
