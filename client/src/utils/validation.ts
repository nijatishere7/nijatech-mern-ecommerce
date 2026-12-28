// Keep in sync with server/schemas/auth.schema.ts.
const MIN_PASSWORD = 6;

export const PASSWORD_HINT = `Ən az ${MIN_PASSWORD} simvol`;

// Each returns what is wrong, or false.
export const getEmailError = (email: string) =>
  !/^\S+@\S+\.\S+$/.test(email.trim()) && "Email ünvanını düzgün daxil edin";

export const getNewPasswordError = (password: string) =>
  password.length < MIN_PASSWORD &&
  `Şifrə ən az ${MIN_PASSWORD} simvoldan ibarət olmalıdır`;

export const getRepeatError = (password: string, repeated: string) =>
  password !== repeated && "Şifrələr üst-üstə düşmür";

// Numbers of Azerbaijan, with the country code or a zero.
export const getPhoneError = (phone: string) =>
  !/^(\+?994|0)\d{9}$/.test(phone.replace(/[\s()-]/g, "")) &&
  "Nömrəni düzgün daxil edin, məsələn: +994 50 123 45 67";

export const getAddressError = (address: string) =>
  address.trim().length < 10 && "Tam ünvanı yazın: şəhər, küçə, bina, mənzil";
