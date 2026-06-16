import { axiosClient, ApiError } from "@/shared/services/httpClient";
import { ENDPOINTS } from "@/shared/lib/api/config";
import type { Usuario, UsuarioListResponse, Rol } from "../types/usuarios.types";

interface SpringPage<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
  page?: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

export const usuariosService = {
  async getRoles(): Promise<Rol[]> {
    try {
      const { data } = await axiosClient.get<Rol[]>(ENDPOINTS.catalogos.roles);
      return data ?? [];
    } catch (error) {
      console.error("Error fetching roles:", error);
      return [];
    }
  },

  async getUsuarios(page: number, pageSize: number): Promise<UsuarioListResponse> {
    try {
      const { data } = await axiosClient.get<SpringPage<Usuario>>(
        ENDPOINTS.usuarios.list,
        { params: { page, size: pageSize } },
      );
      const totalElements = data.page?.totalElements ?? data.totalElements ?? 0;
      return {
        content: data.content ?? [],
        totalElements,
      };
    } catch (error) {
      console.error("Error fetching usuarios:", error);
      return { content: [], totalElements: 0 };
    }
  },

  async getUsuarioById(userId: string): Promise<Usuario | null> {
    try {
      const { data } = await axiosClient.get<Usuario>(ENDPOINTS.usuarios.get(userId));
      return data;
    } catch (error) {
      console.error("Error fetching usuario by id:", error);
      return null;
    }
  },

  async saveUsuarioProfile(
    values: {
      email: string;
      name: string;
      role_id: string;
      password?: string;
      password_change_required?: boolean;
      nombre?: string;
      apellido?: string;
      numDoc?: string;
      tipoDoc?: string;
      registro?: string;
      especialidad?: string;
    },
    userId?: string,
  ): Promise<string> {
    try {
      if (userId) {
        const payload: Record<string, unknown> = {};
        if (values.name) payload.name = values.name.trim();
        if (values.role_id) payload.roleId = values.role_id;

        const { data } = await axiosClient.put<Usuario>(
          ENDPOINTS.usuarios.update(userId),
          payload,
        );
        return data.id;
      }

      const payload: Record<string, unknown> = {
        email: values.email.trim(),
        name: values.name.trim(),
        roleId: values.role_id,
        password: (values.password ?? "").trim(),
      };

      if (values.nombre?.trim()) payload.medicoNombre = values.nombre.trim();
      if (values.apellido?.trim()) payload.medicoApellido = values.apellido.trim();
      if (values.tipoDoc?.trim()) payload.tipoDoc = values.tipoDoc.trim();
      if (values.numDoc?.trim()) payload.numDoc = values.numDoc.trim();
      if (values.registro?.trim()) payload.registro = values.registro.trim();

      const { data } = await axiosClient.post<Usuario>(
        ENDPOINTS.usuarios.create,
        payload,
      );
      return data.id;
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al guardar usuario";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },

  async updateUsuario(
    userId: string,
    updates: {
      name?: string;
      role_id?: string;
      password_change_required?: boolean;
    },
  ): Promise<void> {
    try {
      const payload: Record<string, unknown> = {};
      if (updates.name !== undefined) payload.name = updates.name;
      if (updates.role_id !== undefined) payload.roleId = updates.role_id;
      if (updates.password_change_required !== undefined) {
        payload.passwordChangeRequired = updates.password_change_required;
      }

      await axiosClient.put(ENDPOINTS.usuarios.update(userId), payload);
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al actualizar usuario";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },

  async resetPasswordForUsuario(userId: string, tempPassword: string): Promise<void> {
    try {
      await axiosClient.put(ENDPOINTS.usuarios.resetPassword(userId), {
        newPassword: tempPassword.trim(),
      });
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al resetear contraseña";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },

  async toggleUsuarioActivo(userId: string): Promise<void> {
    try {
      await axiosClient.put(ENDPOINTS.usuarios.toggleActivo(userId));
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message ?? "Error al cambiar estado del usuario";
      throw new ApiError(error?.response?.status ?? 500, message);
    }
  },
};
