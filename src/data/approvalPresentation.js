export function requestAttribution(request, currentUser, users = [], roles = []) {
  const isOwn = Boolean(request.submittedByUid && request.submittedByUid === (currentUser?.uid || currentUser?.id));
  const submitter = isOwn ? currentUser : users.find(user => (user.uid || user.id) === request.submittedByUid);
  const currentRole = roles.find(role => role.id === submitter?.roleId);
  return {
    name: (request.submittedBy || submitter?.name || 'Staff member') + (isOwn ? ' (You)' : ''),
    role: request.submittedRoleName || currentRole?.name || 'Not recorded',
    roleLabel: request.submittedRoleName ? 'Role when submitted' : currentRole ? 'Requester role (current)' : 'Role when submitted',
  };
}

export function submissionRole(currentUser, roles = []) {
  const role = roles.find(entry => entry.id === currentUser?.roleId);
  return role ? { submittedRoleId: role.id, submittedRoleName: role.name } : {};
}

export function requestDate(value) {
  if (!value) return 'Not recorded';
  if (typeof value === 'string') return value;
  if (typeof value.toDate === 'function') return value.toDate().toLocaleDateString('en-IN');
  if (typeof value.seconds === 'number') return new Date(value.seconds * 1000).toLocaleDateString('en-IN');
  return 'Not recorded';
}
