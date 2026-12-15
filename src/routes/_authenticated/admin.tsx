import { createFileRoute } from '@tanstack/react-router';
import { AdminApp } from '@/components/admin/AdminApp';
import { parseAdminSection, sectionLabels } from '@/components/admin/crm-model';
import adminCss from '@/components/admin/admin.css?url';

export const Route = createFileRoute('/_authenticated/admin')({
  validateSearch: (search: Record<string, unknown>) => ({ section: parseAdminSection(search['section']) }),
  head: ({ match }) => ({
    meta: [
      { title: `${sectionLabels[match.search.section]} · Pink Byte CRM` },
      { name: 'description', content: 'Рабочее пространство Pink Byte: заявки, тендеры, холодная база, сделки и проекты.' },
      { property: 'og:title', content: 'Pink Byte CRM · рабочее пространство' },
      { property: 'og:description', content: 'Проекты, задачи и решения студии Pink Byte.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [{ rel: 'stylesheet', href: adminCss }],
  }),
  component: AdminApp,
});