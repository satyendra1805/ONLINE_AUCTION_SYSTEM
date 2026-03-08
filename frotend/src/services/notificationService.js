import axiosInstance from "../api/axiosConfig";

const API_BASE = "/notifications";

// NOTE: WhatsApp + Email notifications must be sent from backend (Twilio/WhatsApp + email provider).

export const notificationService = {
  // Notify buyer that they won + include a payment link
  sendPaymentLink: async (transactionId, payload = undefined) => {
    try {
      const response = await axiosInstance.post(
        `${API_BASE}/transaction/${transactionId}/payment-link`,
        payload
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Notify buyer that payment was received
  sendPaymentConfirmation: async (transactionId, payload = undefined) => {
    try {
      const response = await axiosInstance.post(
        `${API_BASE}/transaction/${transactionId}/payment-confirmation`,
        payload
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

export default notificationService;
