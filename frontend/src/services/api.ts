import {
  Platform,
} from "react-native";

import * as SecureStore from "expo-secure-store";

const TOKEN_KEY =
  "trovia_token";

const configuredApiUrl =
  process.env.EXPO_PUBLIC_API_URL?.trim();

if (!configuredApiUrl) {
  throw new Error(
    "EXPO_PUBLIC_API_URL no está definida. Configúrala en frontend/.env."
  );
}

export const API_BASE_URL =
  configuredApiUrl.replace(/\/+$/, "");

export const API_ORIGIN =
  new URL(API_BASE_URL).origin;

console.log(
  "🌐 API_BASE_URL:",
  API_BASE_URL
);

console.log(
  "🌐 API_ORIGIN:",
  API_ORIGIN
);

async function getToken(): Promise<
  string | null
> {
  if (
    Platform.OS ===
    "web"
  ) {
    return localStorage.getItem(
      TOKEN_KEY
    );
  }

  return SecureStore.getItemAsync(
    TOKEN_KEY
  );
}

export class ApiService {
  /*
   * =====================================================
   * BACKEND
   * =====================================================
   *
   * Configurada mediante EXPO_PUBLIC_API_URL.
   *
   * El valor debe incluir el prefijo /api.
   *
   * =====================================================
   */

  private readonly baseUrl =
    API_BASE_URL;

  /*
   * =====================================================
   * HEADERS AUTH
   * =====================================================
   */

  private async getAuthHeaders(): Promise<
    Record<string, string>
  > {
    const token =
      await getToken();

    const headers: Record<
      string,
      string
    > = {};

    if (token) {
      headers.Authorization =
        `Bearer ${token}`;
    }

    return headers;
  }

  /*
   * =====================================================
   * HEADERS JSON
   * =====================================================
   */

  private async getJsonHeaders(): Promise<
    Record<string, string>
  > {
    return {
      ...(await this.getAuthHeaders()),
      "Content-Type":
        "application/json",
    };
  }

  /*
   * =====================================================
   * ERROR
   * =====================================================
   */

  private async getErrorMessage(
    response: Response
  ): Promise<string> {
    let message =
      `Error HTTP ${response.status} al realizar la petición.`;

    try {
      const errorData =
        await response.json();

      if (
        errorData &&
        typeof errorData ===
          "object" &&
        "message" in
          errorData &&
        typeof errorData.message ===
          "string"
      ) {
        message =
          errorData.message;
      }

      if (
        errorData &&
        typeof errorData ===
          "object" &&
        "error" in
          errorData &&
        typeof errorData.error ===
          "string"
      ) {
        message =
          errorData.error;
      }

      if (
        errorData &&
        typeof errorData ===
          "object" &&
        "detail" in
          errorData &&
        typeof errorData.detail ===
          "string"
      ) {
        message =
          errorData.detail;
      }
    } catch {
      /*
       * La respuesta
       * no era JSON.
       */
    }

    return message;
  }

  /*
   * =====================================================
   * GET
   * =====================================================
   */

  async get<T>(
    endpoint: string
  ): Promise<T> {
    const url =
      `${this.baseUrl}${endpoint}`;

    console.log(
      "🌐 GET API:",
      url
    );

    const response =
      await fetch(
        url,
        {
          method: "GET",
          headers:
            await this.getJsonHeaders(),
        }
      );

    console.log(
      "🌐 GET STATUS:",
      response.status,
      url
    );

    if (
      !response.ok
    ) {
      throw new Error(
        await this.getErrorMessage(
          response
        )
      );
    }

    return response.json();
  }

  /*
   * =====================================================
   * POST JSON
   * =====================================================
   */

  async post<T>(
    endpoint: string,
    body: unknown
  ): Promise<T> {
    const url =
      `${this.baseUrl}${endpoint}`;

    console.log(
      "🌐 POST API:",
      url
    );

    const response =
      await fetch(
        url,
        {
          method: "POST",
          headers:
            await this.getJsonHeaders(),
          body:
            JSON.stringify(
              body
            ),
        }
      );

    if (
      !response.ok
    ) {
      throw new Error(
        await this.getErrorMessage(
          response
        )
      );
    }

    return response.json();
  }

  /*
   * =====================================================
   * POST FORMDATA
   * =====================================================
   */

  async postForm<T>(
    endpoint: string,
    body: FormData
  ): Promise<T> {
    const url =
      `${this.baseUrl}${endpoint}`;

    console.log(
      "🌐 POST FORMDATA:",
      url
    );

    const response =
      await fetch(
        url,
        {
          method: "POST",
          headers:
            await this.getAuthHeaders(),
          body,
        }
      );

    if (
      !response.ok
    ) {
      throw new Error(
        await this.getErrorMessage(
          response
        )
      );
    }

    return response.json();
  }

  /*
   * =====================================================
   * PUT
   * =====================================================
   */

  async put<T>(
    endpoint: string,
    body: unknown
  ): Promise<T> {
    const url =
      `${this.baseUrl}${endpoint}`;

    const response =
      await fetch(
        url,
        {
          method: "PUT",
          headers:
            await this.getJsonHeaders(),
          body:
            JSON.stringify(
              body
            ),
        }
      );

    if (
      !response.ok
    ) {
      throw new Error(
        await this.getErrorMessage(
          response
        )
      );
    }

    return response.json();
  }

  /*
   * =====================================================
   * PATCH
   * =====================================================
   */

  async patch<T>(
    endpoint: string,
    body: unknown
  ): Promise<T> {
    const url =
      `${this.baseUrl}${endpoint}`;

    const response =
      await fetch(
        url,
        {
          method: "PATCH",
          headers:
            await this.getJsonHeaders(),
          body:
            JSON.stringify(
              body
            ),
        }
      );

    if (
      !response.ok
    ) {
      throw new Error(
        await this.getErrorMessage(
          response
        )
      );
    }

    return response.json();
  }

  /*
   * =====================================================
   * DELETE
   * =====================================================
   *
   * Permite enviar un body opcional.
   *
   * Ejemplo:
   *
   * DELETE /auth/account
   * { passwordActual: "..." }
   *
   * Las llamadas DELETE sin body
   * siguen funcionando igual.
   * =====================================================
   */

  async delete<T>(
    endpoint: string,
    body?: unknown
  ): Promise<T> {
    const url =
      `${this.baseUrl}${endpoint}`;

    const response =
      await fetch(
        url,
        {
          method: "DELETE",
          headers:
            await this.getJsonHeaders(),
          ...(body !== undefined
            ? {
                body:
                  JSON.stringify(
                    body
                  ),
              }
            : {}),
        }
      );

    if (
      !response.ok
    ) {
      throw new Error(
        await this.getErrorMessage(
          response
        )
      );
    }

    return response.json();
  }
}

export const api =
  new ApiService();