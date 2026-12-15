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
      brief_submissions: {
        Row: {
          brief: string
          channel: string | null
          consent_at: string
          consent_version: string
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          brief: string
          channel?: string | null
          consent_at?: string
          consent_version?: string
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          brief?: string
          channel?: string | null
          consent_at?: string
          consent_version?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      contact_requests: {
        Row: {
          about: string | null
          channel: string | null
          consent_version: string
          contact: string
          created_at: string
          file_names: string[]
          id: string
          name: string
          read_at: string | null
          service: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          channel?: string | null
          consent_version?: string
          contact: string
          created_at?: string
          file_names?: string[]
          id?: string
          name: string
          read_at?: string | null
          service?: string | null
          status?: string
        }
        Update: {
          about?: string | null
          channel?: string | null
          consent_version?: string
          contact?: string
          created_at?: string
          file_names?: string[]
          id?: string
          name?: string
          read_at?: string | null
          service?: string | null
          status?: string
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          about: string
          consent: boolean
          consent_version: string
          contact: string
          created_at: string
          files: string[]
          id: string
          name: string
          service: string | null
        }
        ComputedFields: never
        Insert: {
          about: string
          consent?: boolean
          consent_version?: string
          contact: string
          created_at?: string
          files?: string[]
          id?: string
          name: string
          service?: string | null
        }
        Update: {
          about?: string
          consent?: boolean
          consent_version?: string
          contact?: string
          created_at?: string
          files?: string[]
          id?: string
          name?: string
          service?: string | null
        }
        Relationships: []
      }
      crm_activities: {
        Row: {
          action: string
          created_at: string
          detail: string | null
          entity: string
          entity_id: string
          id: string
          user_id: string | null
          user_name: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          detail?: string | null
          entity: string
          entity_id: string
          id?: string
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          detail?: string | null
          entity?: string
          entity_id?: string
          id?: string
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      crm_clients: {
        Row: {
          address: string | null
          contact_person: string | null
          created_at: string
          email: string | null
          id: string
          inn: string | null
          legal_name: string | null
          messenger: string | null
          name: string
          niche: string | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          phone: string | null
          position: string | null
          site: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          inn?: string | null
          legal_name?: string | null
          messenger?: string | null
          name: string
          niche?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          phone?: string | null
          position?: string | null
          site?: string | null
          status?: string
        }
        Update: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          inn?: string | null
          legal_name?: string | null
          messenger?: string | null
          name?: string
          niche?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          phone?: string | null
          position?: string | null
          site?: string | null
          status?: string
        }
        Relationships: []
      }
      crm_cold_companies: {
        Row: {
          address: string | null
          app: string | null
          batch: string | null
          call_result: string | null
          check_note: string | null
          check_reason: string | null
          client_id: string | null
          contact: string | null
          created_at: string
          deal_id: string | null
          id: string
          launch: string | null
          launch_type: string | null
          links: NonNullable<Json>
          list: string | null
          name: string
          next_contact_at: string | null
          next_step: string | null
          niche: string | null
          notes: string | null
          observation: string | null
          owner_id: string | null
          owner_name: string | null
          phone: string | null
          question: string | null
          region: string | null
          segment: string | null
          site: string | null
          site_url: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          app?: string | null
          batch?: string | null
          call_result?: string | null
          check_note?: string | null
          check_reason?: string | null
          client_id?: string | null
          contact?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          launch?: string | null
          launch_type?: string | null
          links?: NonNullable<Json>
          list?: string | null
          name: string
          next_contact_at?: string | null
          next_step?: string | null
          niche?: string | null
          notes?: string | null
          observation?: string | null
          owner_id?: string | null
          owner_name?: string | null
          phone?: string | null
          question?: string | null
          region?: string | null
          segment?: string | null
          site?: string | null
          site_url?: string | null
          status?: string
        }
        Update: {
          address?: string | null
          app?: string | null
          batch?: string | null
          call_result?: string | null
          check_note?: string | null
          check_reason?: string | null
          client_id?: string | null
          contact?: string | null
          created_at?: string
          deal_id?: string | null
          id?: string
          launch?: string | null
          launch_type?: string | null
          links?: NonNullable<Json>
          list?: string | null
          name?: string
          next_contact_at?: string | null
          next_step?: string | null
          niche?: string | null
          notes?: string | null
          observation?: string | null
          owner_id?: string | null
          owner_name?: string | null
          phone?: string | null
          question?: string | null
          region?: string | null
          segment?: string | null
          site?: string | null
          site_url?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_cold_companies_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "crm_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_deal_payments: {
        Row: {
          amount: number
          created_at: string
          deal_id: string | null
          due: string | null
          due_on_delivery: boolean
          id: string
          kind: string
          name: string
          paid: boolean
          paid_at: string | null
          position: number
          project_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          deal_id?: string | null
          due?: string | null
          due_on_delivery?: boolean
          id?: string
          kind?: string
          name: string
          paid?: boolean
          paid_at?: string | null
          position?: number
          project_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          deal_id?: string | null
          due?: string | null
          due_on_delivery?: boolean
          id?: string
          kind?: string
          name?: string
          paid?: boolean
          paid_at?: string | null
          position?: number
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_deal_payments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_deal_payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "crm_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_deals: {
        Row: {
          amount: number | null
          client_id: string | null
          company: string | null
          contact: string | null
          created_at: string
          id: string
          next_step: string | null
          next_step_at: string | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          refuse_reason: string | null
          service: string | null
          source: string
          source_id: string | null
          stage: string
          title: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          client_id?: string | null
          company?: string | null
          contact?: string | null
          created_at?: string
          id?: string
          next_step?: string | null
          next_step_at?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          refuse_reason?: string | null
          service?: string | null
          source?: string
          source_id?: string | null
          stage?: string
          title: string
        }
        Update: {
          amount?: number | null
          client_id?: string | null
          company?: string | null
          contact?: string | null
          created_at?: string
          id?: string
          next_step?: string | null
          next_step_at?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          refuse_reason?: string | null
          service?: string | null
          source?: string
          source_id?: string | null
          stage?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_deals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "crm_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string | null
          created_name: string | null
          id: string
          name: string
          note: string | null
          spent_on: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          created_by?: string | null
          created_name?: string | null
          id?: string
          name: string
          note?: string | null
          spent_on?: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string | null
          created_name?: string | null
          id?: string
          name?: string
          note?: string | null
          spent_on?: string
        }
        Relationships: []
      }
      crm_files: {
        Row: {
          category: string | null
          created_at: string
          entity: string
          entity_id: string
          id: string
          name: string
          path: string
          size: number
          uploaded_by: string | null
          uploaded_name: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          entity: string
          entity_id: string
          id?: string
          name: string
          path: string
          size?: number
          uploaded_by?: string | null
          uploaded_name?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          entity?: string
          entity_id?: string
          id?: string
          name?: string
          path?: string
          size?: number
          uploaded_by?: string | null
          uploaded_name?: string | null
        }
        Relationships: []
      }
      crm_leads: {
        Row: {
          channel: string
          client_id: string | null
          company: string | null
          contact: string
          created_at: string
          deal_id: string | null
          id: string
          message: string | null
          name: string
          next_step: string | null
          next_step_at: string | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          source_id: string | null
          source_kind: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          client_id?: string | null
          company?: string | null
          contact: string
          created_at?: string
          deal_id?: string | null
          id?: string
          message?: string | null
          name: string
          next_step?: string | null
          next_step_at?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          source_id?: string | null
          source_kind?: string
          status?: string
          updated_at?: string
        }
        Update: {
          channel?: string
          client_id?: string | null
          company?: string | null
          contact?: string
          created_at?: string
          deal_id?: string | null
          id?: string
          message?: string | null
          name?: string
          next_step?: string | null
          next_step_at?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          source_id?: string | null
          source_kind?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_leads_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "crm_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_payments: {
        Row: {
          amount: number
          id: string
          name: string
          paid: boolean
          paid_at: string | null
          project_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          id?: string
          name: string
          paid?: boolean
          paid_at?: string | null
          project_id: string
        }
        Update: {
          amount?: number
          id?: string
          name?: string
          paid?: boolean
          paid_at?: string | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_payments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "crm_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_project_stages: {
        Row: {
          done: boolean
          due: string | null
          id: string
          name: string
          position: number
          project_id: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          due?: string | null
          id?: string
          name: string
          position?: number
          project_id: string
        }
        Update: {
          done?: boolean
          due?: string | null
          id?: string
          name?: string
          position?: number
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_project_stages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "crm_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_projects: {
        Row: {
          amount: number | null
          created_at: string
          deadline: string | null
          deal_id: string | null
          id: string
          name: string
          stage: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          deadline?: string | null
          deal_id?: string | null
          id?: string
          name: string
          stage?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          deadline?: string | null
          deal_id?: string | null
          id?: string
          name?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_projects_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "crm_deals"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_tenders: {
        Row: {
          amount: number | null
          created_at: string
          customer: string | null
          deadline: string | null
          deal_id: string | null
          id: string
          link: string | null
          next_step: string | null
          next_step_at: string | null
          notes: string | null
          owner_id: string | null
          owner_name: string | null
          platform: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          customer?: string | null
          deadline?: string | null
          deal_id?: string | null
          id?: string
          link?: string | null
          next_step?: string | null
          next_step_at?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          platform?: string
          status?: string
          title: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          customer?: string | null
          deadline?: string | null
          deal_id?: string | null
          id?: string
          link?: string | null
          next_step?: string | null
          next_step_at?: string | null
          notes?: string | null
          owner_id?: string | null
          owner_name?: string | null
          platform?: string
          status?: string
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string
          id: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      [_ in never]: never
    }
    Functions: {
      admin_add_staff: {
        Args: {
          _full_name: string
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "manager"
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
      app_role: ["admin", "manager"],
    },
  },
} as const
