export function getPasswordValidationError(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Z]/.test(password)) return 'Include at least one uppercase letter.'
  if (!/[0-9]/.test(password)) return 'Include at least one number.'
  return null
}

export function isValidPhoneNumber(phone: string): boolean {
  const digitCount = phone.replace(/\D/g, '').length
  return digitCount >= 7 && digitCount <= 15
}
