// ==============================
// EMAIL
// ==============================

export function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return regex.test(email.trim());
}

// ==============================
// PASSWORD
// ==============================

export function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password)
  );
}

export function passwordsMatch(
  password: string,
  confirmPassword: string
): boolean {
  return password === confirmPassword;
}

// ==============================
// PASSWORD STRENGTH
// ==============================

export type PasswordStrength =
  | "weak"
  | "medium"
  | "strong";

export function getPasswordStrength(
  password: string
): PasswordStrength {
  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return "weak";
  if (score <= 4) return "medium";

  return "strong";
}

// ==============================
// PASSWORD STRENGTH COLOR
// ==============================

export function getPasswordStrengthColor(
  strength: PasswordStrength
): string {
  switch (strength) {
    case "weak":
      return "#EF4444";

    case "medium":
      return "#F59E0B";

    case "strong":
      return "#22C55E";

    default:
      return "#EF4444";
  }
}

// ==============================
// PASSWORD STRENGTH LABEL
// ==============================

export function getPasswordStrengthLabel(
  strength: PasswordStrength
): string {
  switch (strength) {
    case "weak":
      return "Débil";

    case "medium":
      return "Media";

    case "strong":
      return "Fuerte";

    default:
      return "";
  }
}