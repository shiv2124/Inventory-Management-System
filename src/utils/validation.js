export function validateEmail(email) {
  if (!email || !email.trim()) {
    return { isValid: false, message: 'Email address is required.' };
  }
  const cleanEmail = email.trim();
  if(cleanEmail.length>150)return {isValid:false,message:'Email address must be 150 characters or fewer.'};
  // Practical email syntax for store accounts (not a complete RFC parser).
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const [local,domain]=cleanEmail.split('@');
  if (!emailRegex.test(cleanEmail) || local?.length>64 || local?.startsWith('.') || local?.endsWith('.') || local?.includes('..') || !domain?.split('.').every(part=>part.length<=63 && /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(part))) {
    return { isValid: false, message: 'Please enter a valid email address (e.g. name@domain.com).' };
  }
  return { isValid: true, message: '' };
}

export function validatePassword(newPassword, oldPassword = null) {
  if (!newPassword) {
    return { isValid: false, message: 'Password is required.' };
  }
  if(newPassword.length>64)return {isValid:false,message:'Password must be 64 characters or fewer.'};
  // Length constraint: At least 8 characters
  if (newPassword.length < 8) {
    return { isValid: false, message: 'Password must be at least 8 characters long.' };
  }
  // Must contain at least one letter
  if (!/[a-zA-Z]/.test(newPassword)) {
    return { isValid: false, message: 'Password must contain at least one letter.' };
  }
  // Must contain at least one number
  if (!/\d/.test(newPassword)) {
    return { isValid: false, message: 'Password must contain at least one number (0-9).' };
  }
  // Must contain at least one special character
  const specialCharRegex = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;
  if (!specialCharRegex.test(newPassword)) {
    return { isValid: false, message: 'Password must contain at least one special character (e.g. !@#$%&*).' };
  }
  // Must NOT match the old/previous password
  if (oldPassword && newPassword === oldPassword) {
    return { isValid: false, message: 'New password cannot be the same as your current or previous password.' };
  }
  return { isValid: true, message: '' };
}
