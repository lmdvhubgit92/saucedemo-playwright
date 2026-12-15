export const requiredFieldScenarios = [
  {
    field: 'nombre',
    firstName: '',
    lastName: '',
    postalCode: '',
    expectedMessage: 'Error: First Name is required',
  },
  {
    field: 'apellido',
    firstName: 'Test',
    lastName: '',
    postalCode: '',
    expectedMessage: 'Error: Last Name is required',
  },
  {
    field: 'código postal',
    firstName: 'Test',
    lastName: 'Customer',
    postalCode: '',
    expectedMessage: 'Error: Postal Code is required',
  },
] as const;
