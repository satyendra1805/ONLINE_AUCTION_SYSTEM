import axiosInstance from "../api/axiosConfig";

const API_BASE = "/payments";

// NOTE: Payments + payment links must be created server-side.
// This service expects your backend to implement the endpoints below.

export const paymentService = {
  // Create a hosted payment link/session for a transaction.
  // Expected response shape: { url: "https://..." }
  createPaymentLink: async (transactionId, { successUrl, cancelUrl } = {}) => {
    try {
      const response = await axiosInstance.post(
        `${API_BASE}/transaction/${transactionId}/link`,
        {
          successUrl,
          cancelUrl,
        }
      );
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

export default paymentService;
