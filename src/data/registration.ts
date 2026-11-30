import { uniqueId } from './unique';

export type Gender = 'Male' | 'Female' | 'Other';
export type Skill = 'JavaScript' | 'Python' | 'Java' | 'C#';

/** Todos os campos do formulário de registro. Só os quatro primeiros são obrigatórios. */
export interface Registration {
  fullName: string;
  email: string;
  password: string;
  acceptTerms: boolean;
  phone?: string;
  /** Formato ISO (AAAA-MM-DD), o valor que um <input type="date"> recebe em qualquer navegador. */
  dateOfBirth?: string;
  country?: string;
  gender?: Gender;
  skills?: Skill[];
  bio?: string;
}

/** Regras que a própria tela anuncia. */
export const RULES = {
  passwordMinLength: 8,
  bioMaxLength: 200,
} as const;

/** Mensagens exibidas pelo formulário para cada campo obrigatório. */
export const ERROR = {
  fullName: 'Name is required',
  email: 'Valid email is required',
  password: 'Password must be at least 8 characters',
  terms: 'You must accept the terms',
} as const;

export const SUCCESS_MESSAGE = 'Registration successful! Welcome aboard.';

/**
 * E-mails inválidos representativos, um por classe de erro.
 * A lista é curta de propósito: a combinatória completa pertence a um teste de unidade da validação.
 */
export const INVALID_EMAILS = [
  { value: 'sem-arroba.example.com', reason: 'sem @' },
  { value: 'usuaria@dominio', reason: 'domínio sem ponto' },
  { value: '@example.com', reason: 'sem a parte local' },
  { value: 'usuaria qa@example.com', reason: 'espaço no meio' },
] as const;

/**
 * Test Data Builder do cadastro: sempre válido, completo e único.
 * A senha é gerada a cada chamada e não dá acesso a nada: não é um segredo.
 */
export function buildRegistration(overrides: Partial<Registration> = {}): Required<Registration> {
  const id = uniqueId();
  return {
    fullName: `Pessoa QA ${id}`,
    email: `registro.${id}@example.com`,
    password: `Qa!${id}9z`,
    acceptTerms: true,
    phone: '+55 11 95555-0100',
    dateOfBirth: '1995-08-17',
    country: 'Brazil',
    gender: 'Female',
    skills: ['JavaScript', 'Python'],
    bio: `Cadastro de teste ${id}.`,
    ...overrides,
  };
}
