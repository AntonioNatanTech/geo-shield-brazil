export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_convites: {
        Row: {
          created_at: string
          email: string
          id: string
          usado_em: string | null
          usado_por: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          usado_em?: string | null
          usado_por?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          usado_em?: string | null
          usado_por?: string | null
        }
        Relationships: []
      }
      alertadefesacivil: {
        Row: {
          area_risco_id: number | null
          data_emissao: string | null
          id: number
          mensagem: string
          nivel_alerta: string
          status_resolucao: string | null
        }
        Insert: {
          area_risco_id?: number | null
          data_emissao?: string | null
          id?: number
          mensagem: string
          nivel_alerta: string
          status_resolucao?: string | null
        }
        Update: {
          area_risco_id?: number | null
          data_emissao?: string | null
          id?: number
          mensagem?: string
          nivel_alerta?: string
          status_resolucao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alertadefesacivil_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "arearisco"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alertadefesacivil_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "v_area_risco"
            referencedColumns: ["id"]
          },
        ]
      }
      arearisco: {
        Row: {
          geometria: unknown
          id: number
          municipio: string | null
          nivel_vulnerabilidade: string
          nome_localidade: string
          populacao_exposta: number | null
          regiao_id: number | null
          tipo_risco: string
          uf: string | null
        }
        Insert: {
          geometria?: unknown
          id?: number
          municipio?: string | null
          nivel_vulnerabilidade: string
          nome_localidade: string
          populacao_exposta?: number | null
          regiao_id?: number | null
          tipo_risco: string
          uf?: string | null
        }
        Update: {
          geometria?: unknown
          id?: number
          municipio?: string | null
          nivel_vulnerabilidade?: string
          nome_localidade?: string
          populacao_exposta?: number | null
          regiao_id?: number | null
          tipo_risco?: string
          uf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "arearisco_regiao_id_fkey"
            columns: ["regiao_id"]
            isOneToOne: false
            referencedRelation: "regiao"
            referencedColumns: ["id"]
          },
        ]
      }
      historicodesastre: {
        Row: {
          area_risco_id: number | null
          danos_estimados: number | null
          data_ocorrencia: string
          desalojados: number | null
          descricao: string
          id: number
          localidade: string | null
          mortos: number | null
          referencia: string | null
          severidade: string
          tipo_descricao: string | null
          tipo_evento: string | null
          uf: string | null
          volume_pluviometrico: string | null
        }
        Insert: {
          area_risco_id?: number | null
          danos_estimados?: number | null
          data_ocorrencia: string
          desalojados?: number | null
          descricao: string
          id?: number
          localidade?: string | null
          mortos?: number | null
          referencia?: string | null
          severidade: string
          tipo_descricao?: string | null
          tipo_evento?: string | null
          uf?: string | null
          volume_pluviometrico?: string | null
        }
        Update: {
          area_risco_id?: number | null
          danos_estimados?: number | null
          data_ocorrencia?: string
          desalojados?: number | null
          descricao?: string
          id?: number
          localidade?: string | null
          mortos?: number | null
          referencia?: string | null
          severidade?: string
          tipo_descricao?: string | null
          tipo_evento?: string | null
          uf?: string | null
          volume_pluviometrico?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historicodesastre_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "arearisco"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historicodesastre_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "v_area_risco"
            referencedColumns: ["id"]
          },
        ]
      }
      leiturasensor: {
        Row: {
          data_hora: string | null
          id: number
          sensor_id: number | null
          unidade_medida: string
          valor_registrado: number
        }
        Insert: {
          data_hora?: string | null
          id?: number
          sensor_id?: number | null
          unidade_medida: string
          valor_registrado: number
        }
        Update: {
          data_hora?: string | null
          id?: number
          sensor_id?: number | null
          unidade_medida?: string
          valor_registrado?: number
        }
        Relationships: [
          {
            foreignKeyName: "leiturasensor_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "sensor"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leiturasensor_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "v_sensor"
            referencedColumns: ["id"]
          },
        ]
      }
      regiao: {
        Row: {
          cep_base: string | null
          id: number
          nome: string
          populacao_estimada: number | null
        }
        Insert: {
          cep_base?: string | null
          id?: number
          nome: string
          populacao_estimada?: number | null
        }
        Update: {
          cep_base?: string | null
          id?: number
          nome?: string
          populacao_estimada?: number | null
        }
        Relationships: []
      }
      sensor: {
        Row: {
          area_risco_id: number | null
          codigo_sensor: string
          id: number
          localizacao: unknown
          status_operacao: string | null
          tipo_sensor: string
        }
        Insert: {
          area_risco_id?: number | null
          codigo_sensor: string
          id?: number
          localizacao?: unknown
          status_operacao?: string | null
          tipo_sensor: string
        }
        Update: {
          area_risco_id?: number | null
          codigo_sensor?: string
          id?: number
          localizacao?: unknown
          status_operacao?: string | null
          tipo_sensor?: string
        }
        Relationships: [
          {
            foreignKeyName: "sensor_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "arearisco"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sensor_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "v_area_risco"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      v_area_risco: {
        Row: {
          centro_lat: number | null
          centro_lng: number | null
          geojson: Json | null
          id: number | null
          municipio: string | null
          nivel_vulnerabilidade: string | null
          nome_localidade: string | null
          populacao_estimada: number | null
          populacao_exposta: number | null
          regiao: string | null
          tipo_risco: string | null
          uf: string | null
        }
        Relationships: []
      }
      v_sensor: {
        Row: {
          area_risco_id: number | null
          codigo_sensor: string | null
          data_hora: string | null
          id: number | null
          lat: number | null
          lng: number | null
          status_operacao: string | null
          tipo_sensor: string | null
          unidade_medida: string | null
          valor_registrado: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sensor_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "arearisco"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sensor_area_risco_id_fkey"
            columns: ["area_risco_id"]
            isOneToOne: false
            referencedRelation: "v_area_risco"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      chuva_exige_emergencia: {
        Args: { tipo: string; unidade: string; valor: number }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      resgatar_convite_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
