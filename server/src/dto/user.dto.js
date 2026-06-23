function userToDTO(user) {
  if (!user) return null
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    gender: user.gender || null,
    role: user.role,
    address: user.address || null,
    isGuest: user.isGuest || false,
    emailVerified: user.emailVerified || false,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

module.exports = { userToDTO }
