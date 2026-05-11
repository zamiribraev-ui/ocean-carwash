export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          id: string
          customer_id: string
          location_id: string
          service_id: string
          vehicle_id: string
          wash_bay_id: string | null
          slot_start: string
          slot_end: string
          status: Database["public"]["Enums"]["booking_status"]
          fasttrack_enabled: boolean
          fasttrack_surcharge: number
          customer_note: string | null
          operator_note: string | null
          invited_at: string | null
          arrived_at: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
      }
      business_hours: {
        Row: {
          id: string
          location_id: string
          weekday: number
          open_time: string
          close_time: string
          slot_interval_minutes: number
          is_closed: boolean
          created_at: string
          updated_at: string
        }
      }
      locations: {
        Row: {
          id: string
          name: string
          slug: string
          address: string | null
          timezone: string
          queue_invite_window_minutes: number
          fasttrack_surcharge: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
      }
      notification_logs: {
        Row: {
          id: string
          booking_id: string | null
          customer_id: string
          channel: Database["public"]["Enums"]["notification_channel"]
          status: Database["public"]["Enums"]["notification_status"]
          provider_message_id: string | null
          error_text: string | null
          payload: Json
          requested_at: string
          delivered_at: string | null
          created_at: string
          updated_at: string
        }
      }
      notification_templates: {
        Row: {
          id: string
          template_key: string
          name: string
          channel: Database["public"]["Enums"]["notification_channel"]
          body: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
      }
      profiles: {
        Row: {
          id: string
          full_name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
          whatsapp_service_consent: boolean
          marketing_consent: boolean
          created_at: string
          updated_at: string
        }
      }
      service_recommendations: {
        Row: {
          id: string
          customer_id: string
          vehicle_id: string
          booking_id: string | null
          recommendation_kind: Database["public"]["Enums"]["recommendation_kind"]
          status: Database["public"]["Enums"]["recommendation_status"]
          title: string
          message: string
          score: number
          source: string
          due_at: string | null
          last_sent_at: string | null
          created_at: string
          updated_at: string
        }
      }
      services: {
        Row: {
          id: string
          location_id: string | null
          name: string
          slug: string
          description: string | null
          service_type: Database["public"]["Enums"]["service_type"]
          duration_minutes: number
          price: number | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
      }
      vehicles: {
        Row: {
          id: string
          customer_id: string
          plate_number: string
          brand: string
          model: string
          year: number | null
          mileage: number
          last_oil_change_at: string | null
          last_service_at: string | null
          last_detailing_at: string | null
          is_primary: boolean
          created_at: string
          updated_at: string
        }
      }
      wash_bays: {
        Row: {
          id: string
          location_id: string
          name: string
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_booking: {
        Args: {
          p_location_id: string
          p_service_id: string
          p_vehicle_id: string
          p_slot_start: string
          p_customer_note?: string | null
          p_fasttrack_enabled?: boolean
          p_fasttrack_surcharge?: number | null
        }
        Returns: Database["public"]["Tables"]["bookings"]["Row"]
      }
      generate_recommendations: {
        Args: {
          p_customer_id?: string | null
        }
        Returns: Database["public"]["Tables"]["service_recommendations"]["Row"][]
      }
      get_available_slots: {
        Args: {
          p_location_id: string
          p_service_id: string
          p_booking_date: string
        }
        Returns: {
          slot_start: string
          slot_end: string
          available_bays: number
        }[]
      }
      get_operator_queue: {
        Args: {
          p_target_date?: string
          p_location_id?: string | null
        }
        Returns: {
          booking_id: string
          location_id: string
          location_name: string
          service_name: string
          customer_id: string
          customer_name: string | null
          phone: string | null
          vehicle_id: string
          vehicle_label: string
          slot_start: string
          slot_end: string
          status: Database["public"]["Enums"]["booking_status"]
          invite_ready: boolean
          fasttrack_enabled: boolean
          fasttrack_surcharge: number
        }[]
      }
      mark_invite_ready_bookings: {
        Args: {
          p_window_minutes?: number | null
          p_location_id?: string | null
        }
        Returns: number
      }
      update_booking_status: {
        Args: {
          p_booking_id: string
          p_new_status: Database["public"]["Enums"]["booking_status"]
          p_note?: string | null
        }
        Returns: Database["public"]["Tables"]["bookings"]["Row"]
      }
      upsert_vehicle: {
        Args: {
          p_vehicle_id?: string | null
          p_plate_number: string
          p_brand: string
          p_model: string
          p_year?: number | null
          p_mileage?: number | null
          p_last_oil_change_at?: string | null
          p_last_service_at?: string | null
          p_last_detailing_at?: string | null
        }
        Returns: Database["public"]["Tables"]["vehicles"]["Row"]
      }
    }
    Enums: {
      app_role: "customer" | "operator" | "admin"
      booking_status:
        | "booked"
        | "confirmed"
        | "invite_ready"
        | "invited"
        | "arrived"
        | "in_service"
        | "completed"
        | "no_show"
        | "cancelled"
      notification_channel: "whatsapp"
      notification_status: "queued" | "sent" | "delivered" | "read" | "failed"
      recommendation_kind: "oil_change" | "maintenance" | "detailing"
      recommendation_status: "open" | "sent" | "dismissed" | "completed"
      service_type: "wash" | "service" | "detailing" | "addon"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
