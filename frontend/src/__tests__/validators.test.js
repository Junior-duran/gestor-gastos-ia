import { describe, expect, it } from 'vitest';
import { validateBudgetForm } from '../components/budgets/BudgetForm';
import { validateRegisterForm } from '../pages/RegisterPage';

describe('validateRegisterForm', () => {
  const valid = {
    name: 'Ana',
    email: 'ana@correo.com',
    password: 'claveSegura1',
    confirmPassword: 'claveSegura1',
  };

  it('acepta un formulario completo', () => {
    expect(validateRegisterForm(valid)).toEqual({});
  });

  it('marca cada campo inválido', () => {
    const errors = validateRegisterForm({
      name: ' ',
      email: 'no-es-correo',
      password: 'corta',
      confirmPassword: 'otra',
    });

    expect(Object.keys(errors).sort()).toEqual(['confirmPassword', 'email', 'name', 'password']);
  });
});

describe('validateBudgetForm', () => {
  it('exige categoría y un monto positivo con hasta 2 decimales', () => {
    expect(validateBudgetForm({ categoryId: '', amount: '0' })).toHaveProperty('categoryId');
    expect(validateBudgetForm({ categoryId: 'c1', amount: '1.234' })).toHaveProperty('amount');
    expect(validateBudgetForm({ categoryId: 'c1', amount: '5000.50' })).toEqual({});
  });
});
