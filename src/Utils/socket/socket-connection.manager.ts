const onlineUsers = new Map<string, Set<string>>();

export const addSocketConnection = (
  userId: string,
  socketId: string
): boolean => {
  const userSockets = onlineUsers.get(userId) ?? new Set<string>();

  userSockets.add(socketId);
  onlineUsers.set(userId, userSockets);

  // true means this is the user's first active connection
  return userSockets.size === 1;
};

export const removeSocketConnection = (
  userId: string,
  socketId: string
): boolean => {
  const userSockets = onlineUsers.get(userId);

  if (!userSockets) {
    return false;
  }

  userSockets.delete(socketId);

  if (userSockets.size === 0) {
    onlineUsers.delete(userId);
    return true;
  }

  // User still has another active connection
  return false;
};

export const getUserConnections = (userId: string): number => {
  return onlineUsers.get(userId)?.size ?? 0;
};

export const isUserOnline = (userId: string): boolean => {
  return getUserConnections(userId) > 0;
};
