import { uniqueId } from './unique';

export type Role = 'admin' | 'editor' | 'viewer';
export type Status = 'active' | 'inactive' | 'pending';

/** Uma linha da tabela de usuários, como a tela apresenta. */
export interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

/** Dados que o modal "Add New User" aceita. */
export interface NewUser {
  name: string;
  email: string;
  role: Role;
}

/** Rótulos do seletor de perfil (o valor gravado e exibido na tabela é o mesmo texto em minúsculas). */
export const ROLE_LABEL: Record<Role, string> = { admin: 'Admin', editor: 'Editor', viewer: 'Viewer' };

/** Todo usuário criado pelo modal nasce com esta situação. */
export const STATUS_OF_NEW_USER: Status = 'active';

/**
 * Massa inicial conhecida. A aplicação não tem backend: os usuários nascem no JavaScript da página
 * a cada carregamento. Só o necessário está aqui, em um único lugar; se o PlayLab mudar a massa,
 * este é o único arquivo a atualizar.
 */
export const SEED = {
  /** Total de usuários ao abrir a página. */
  total: 15,
  /** Linhas por página no carregamento. */
  defaultPageSize: 5,
  /** Único usuário com perfil "viewer" e situação "inactive": identifica a linha sem ambiguidade. */
  inactiveViewer: { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', role: 'viewer', status: 'inactive' },
  /** Usuário com situação "pending", localizado pelo e-mail. */
  pendingEditor: { id: 5, name: 'Ethan Hunt', email: 'ethan@example.com', role: 'editor', status: 'pending' },
} as const satisfies { total: number; defaultPageSize: number; inactiveViewer: UserRow; pendingEditor: UserRow };

/**
 * Test Data Builder de usuário: sempre válido e único; o teste sobrescreve só o que quer exercitar.
 * O domínio example.com é reservado para documentação e testes (RFC 2606): nenhum dado real.
 */
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const id = uniqueId();
  return {
    name: `Usuária QA ${id}`,
    email: `qa.${id}@example.com`,
    role: 'editor',
    ...overrides,
  };
}
