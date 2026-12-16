import { ErrorMessages } from "@/constants/Errors";

import { userMessage } from "./api-error-message";

export class ApiError extends Error {
  readonly status: number;
  readonly serverMessage?: string;

  constructor(message: string, status: number, serverMessage?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.serverMessage = serverMessage;
  }
}

/**This is official way to type custom errors for react-query */
declare module "@tanstack/react-query" {
  interface Register {
    defaultError: ApiError;
  }
}

export const retryApiError = (failureCount: number, error: ApiError) =>
  failureCount < 3 && ([0, 408].includes(error.status) || error.status >= 500);

export const getServerError = (status: number, body: unknown) => {
  if (typeof body === "object" && body !== null && "message" in body) {
    const { message } = body;
    if (typeof message === "string")
      return new ApiError(userMessage(message), status, message);
  }
  return new ApiError(ErrorMessages.FAILED_REQUEST, status);
};
