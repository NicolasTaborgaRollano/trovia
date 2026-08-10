export class ApiService {
  private readonly baseUrl =
    "http://localhost:3000/api";

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(
      `${this.baseUrl}${endpoint}`
    );

    if (!response.ok) {
      throw new Error(
        "Error al realizar la petición."
      );
    }

    return response.json();
  }

  async post<T>(
    endpoint: string,
    body: unknown
  ): Promise<T> {
    const response = await fetch(
      `${this.baseUrl}${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      throw new Error(
        "Error al realizar la petición."
      );
    }

    return response.json();
  }

  async put<T>(
    endpoint: string,
    body: unknown
  ): Promise<T> {
    const response = await fetch(
      `${this.baseUrl}${endpoint}`,
      {
        method: "PUT",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      throw new Error(
        "Error al realizar la petición."
      );
    }

    return response.json();
  }

  async delete<T>(
    endpoint: string
  ): Promise<T> {
    const response = await fetch(
      `${this.baseUrl}${endpoint}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error(
        "Error al realizar la petición."
      );
    }

    return response.json();
  }
}

export const api = new ApiService();