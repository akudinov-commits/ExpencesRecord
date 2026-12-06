export interface AllowedSubjects { allowedSubject: string; secondAllowedSubject?: string | undefined }

export function isAllowedSubject(subject: string, policy: AllowedSubjects): boolean {
  return !!subject && (subject === policy.allowedSubject || subject === policy.secondAllowedSubject);
}
