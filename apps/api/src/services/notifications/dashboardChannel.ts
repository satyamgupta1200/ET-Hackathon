import { getIO } from "../../sockets/index.js";

export const dashboardChannel = {
  notifyUser: async (userId: string, alertData: any): Promise<boolean> => {
    try {
      const io = getIO();
      if (io) {
        io.to(`user:${userId}`).emit("notification:new", alertData);
        return true;
      }
      return false;
    } catch (err: any) {
      console.error(`❌ Dashboard dispatch failed to ${userId}:`, err.message);
      return false;
    }
  }
};
