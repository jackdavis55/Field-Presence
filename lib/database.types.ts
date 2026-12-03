export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      disciplines: {
        Row: {
          active: boolean;
          created_at: string;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      engagement_participants: {
        Row: {
          engagement_id: string;
          manager_id: string;
        };
        ComputedFields: never;
        Insert: {
          engagement_id: string;
          manager_id: string;
        };
        Update: {
          engagement_id?: string;
          manager_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "engagement_participants_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagement_participants_manager_id_fkey";
            columns: ["manager_id"];
            isOneToOne: false;
            referencedRelation: "managers";
            referencedColumns: ["id"];
          },
        ];
      };
      engagements: {
        Row: {
          activity: string | null;
          actual_end: string | null;
          actual_start: string | null;
          actual_time_approximate: boolean;
          area_id: string | null;
          cancel_reason: string | null;
          completed_at: string | null;
          created_at: string;
          description: string | null;
          engagement_origin: string;
          expectations: string | null;
          group_id: string | null;
          host_notified: boolean | null;
          id: string;
          intervention: string | null;
          lead_manager_id: string;
          no_action_reason: string | null;
          outcomes: string | null;
          planned_end: string | null;
          planned_start: string | null;
          preparation: string | null;
          prior_engagement_id: string | null;
          process_id: string | null;
          purposes: string[];
          recommendations: string | null;
          reflection: string | null;
          status: string;
          title: string;
          updated_at: string;
          workforce_feedback: string | null;
        };
        ComputedFields: never;
        Insert: {
          activity?: string | null;
          actual_end?: string | null;
          actual_start?: string | null;
          actual_time_approximate?: boolean;
          area_id?: string | null;
          cancel_reason?: string | null;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          engagement_origin: string;
          expectations?: string | null;
          group_id?: string | null;
          host_notified?: boolean | null;
          id?: string;
          intervention?: string | null;
          lead_manager_id: string;
          no_action_reason?: string | null;
          outcomes?: string | null;
          planned_end?: string | null;
          planned_start?: string | null;
          preparation?: string | null;
          prior_engagement_id?: string | null;
          process_id?: string | null;
          purposes: string[];
          recommendations?: string | null;
          reflection?: string | null;
          status: string;
          title: string;
          updated_at?: string;
          workforce_feedback?: string | null;
        };
        Update: {
          activity?: string | null;
          actual_end?: string | null;
          actual_start?: string | null;
          actual_time_approximate?: boolean;
          area_id?: string | null;
          cancel_reason?: string | null;
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          engagement_origin?: string;
          expectations?: string | null;
          group_id?: string | null;
          host_notified?: boolean | null;
          id?: string;
          intervention?: string | null;
          lead_manager_id?: string;
          no_action_reason?: string | null;
          outcomes?: string | null;
          planned_end?: string | null;
          planned_start?: string | null;
          preparation?: string | null;
          prior_engagement_id?: string | null;
          process_id?: string | null;
          purposes?: string[];
          recommendations?: string | null;
          reflection?: string | null;
          status?: string;
          title?: string;
          updated_at?: string;
          workforce_feedback?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "engagements_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "reference_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagements_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "reference_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagements_lead_manager_id_fkey";
            columns: ["lead_manager_id"];
            isOneToOne: false;
            referencedRelation: "managers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagements_prior_engagement_id_fkey";
            columns: ["prior_engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "engagements_process_id_fkey";
            columns: ["process_id"];
            isOneToOne: false;
            referencedRelation: "reference_items";
            referencedColumns: ["id"];
          },
        ];
      };
      follow_ups: {
        Row: {
          closed_at: string | null;
          created_at: string;
          description: string;
          due_date: string;
          engagement_id: string;
          external_reference: string | null;
          external_system: string | null;
          feedback: string | null;
          id: string;
          observation_id: string | null;
          outcome: string | null;
          owner_id: string;
          route: string;
          status: string;
          updated_at: string;
          verification: string | null;
        };
        ComputedFields: never;
        Insert: {
          closed_at?: string | null;
          created_at?: string;
          description: string;
          due_date: string;
          engagement_id: string;
          external_reference?: string | null;
          external_system?: string | null;
          feedback?: string | null;
          id?: string;
          observation_id?: string | null;
          outcome?: string | null;
          owner_id: string;
          route: string;
          status: string;
          updated_at?: string;
          verification?: string | null;
        };
        Update: {
          closed_at?: string | null;
          created_at?: string;
          description?: string;
          due_date?: string;
          engagement_id?: string;
          external_reference?: string | null;
          external_system?: string | null;
          feedback?: string | null;
          id?: string;
          observation_id?: string | null;
          outcome?: string | null;
          owner_id?: string;
          route?: string;
          status?: string;
          updated_at?: string;
          verification?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "follow_ups_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follow_ups_observation_id_fkey";
            columns: ["observation_id"];
            isOneToOne: false;
            referencedRelation: "observations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "follow_ups_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "managers";
            referencedColumns: ["id"];
          },
        ];
      };
      group_engagement_targets: {
        Row: {
          created_at: string;
          group_id: string;
          healthy_count: number;
          id: string;
          month_start: string;
          rationale: string;
          updated_at: string;
          updated_by_manager_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          group_id: string;
          healthy_count: number;
          id?: string;
          month_start: string;
          rationale: string;
          updated_at?: string;
          updated_by_manager_id: string;
        };
        Update: {
          created_at?: string;
          group_id?: string;
          healthy_count?: number;
          id?: string;
          month_start?: string;
          rationale?: string;
          updated_at?: string;
          updated_by_manager_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "group_engagement_targets_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "reference_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "group_engagement_targets_updated_by_manager_id_fkey";
            columns: ["updated_by_manager_id"];
            isOneToOne: false;
            referencedRelation: "managers";
            referencedColumns: ["id"];
          },
        ];
      };
      history: {
        Row: {
          actor_manager_id: string | null;
          after_data: Json | null;
          before_data: Json | null;
          created_at: string;
          entity_id: string;
          entity_type: string;
          event: string;
          id: string;
          reason: string | null;
        };
        ComputedFields: never;
        Insert: {
          actor_manager_id?: string | null;
          after_data?: Json | null;
          before_data?: Json | null;
          created_at?: string;
          entity_id: string;
          entity_type: string;
          event: string;
          id?: string;
          reason?: string | null;
        };
        Update: {
          actor_manager_id?: string | null;
          after_data?: Json | null;
          before_data?: Json | null;
          created_at?: string;
          entity_id?: string;
          entity_type?: string;
          event?: string;
          id?: string;
          reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "history_actor_manager_id_fkey";
            columns: ["actor_manager_id"];
            isOneToOne: false;
            referencedRelation: "managers";
            referencedColumns: ["id"];
          },
        ];
      };
      managers: {
        Row: {
          active: boolean;
          created_at: string;
          discipline_id: string;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          discipline_id: string;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          discipline_id?: string;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "managers_discipline_id_fkey";
            columns: ["discipline_id"];
            isOneToOne: false;
            referencedRelation: "disciplines";
            referencedColumns: ["id"];
          },
        ];
      };
      observations: {
        Row: {
          context: string | null;
          created_at: string;
          engagement_id: string;
          escalation_note: string | null;
          escalation_reference: string | null;
          facts: string;
          id: string;
          interpretation: string | null;
          response: string | null;
          theme_id: string | null;
          type: string;
          updated_at: string;
          urgency: string;
        };
        ComputedFields: never;
        Insert: {
          context?: string | null;
          created_at?: string;
          engagement_id: string;
          escalation_note?: string | null;
          escalation_reference?: string | null;
          facts: string;
          id?: string;
          interpretation?: string | null;
          response?: string | null;
          theme_id?: string | null;
          type: string;
          updated_at?: string;
          urgency: string;
        };
        Update: {
          context?: string | null;
          created_at?: string;
          engagement_id?: string;
          escalation_note?: string | null;
          escalation_reference?: string | null;
          facts?: string;
          id?: string;
          interpretation?: string | null;
          response?: string | null;
          theme_id?: string | null;
          type?: string;
          updated_at?: string;
          urgency?: string;
        };
        Relationships: [
          {
            foreignKeyName: "observations_engagement_id_fkey";
            columns: ["engagement_id"];
            isOneToOne: false;
            referencedRelation: "engagements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "observations_theme_id_fkey";
            columns: ["theme_id"];
            isOneToOne: false;
            referencedRelation: "reference_items";
            referencedColumns: ["id"];
          },
        ];
      };
      reference_items: {
        Row: {
          active: boolean;
          created_at: string;
          id: string;
          kind: string;
          name: string;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          id?: string;
          kind: string;
          name: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          id?: string;
          kind?: string;
          name?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      copy_targets: {
        Args: { actor: string; target_month: string };
        Returns: number;
      };
      coverage_counts: {
        Args: { since: string; tz: string; until_date: string };
        Returns: {
          group_id: string;
          month: string;
          origin: string;
          series: string;
          total: number;
        }[];
      };
      save_engagement: {
        Args: {
          actor: string;
          change_reason: string;
          data: Json;
          notes: Json;
          participants: string[];
          record_id: string;
          version: string;
        };
        Returns: string;
      };
      save_follow_up: {
        Args: {
          actor: string;
          change_reason: string;
          data: Json;
          record_id: string;
          version: string;
        };
        Returns: string;
      };
      save_target: {
        Args: {
          actor: string;
          target_count: number;
          target_group: string;
          target_month: string;
          target_reason: string;
          version: string;
        };
        Returns: string;
      };
      search_learning: {
        Args: {
          area: string;
          discipline: string;
          observation_type: string;
          origin: string;
          page_number: number;
          since: string;
          term: string;
          theme: string;
          until_date: string;
          work_group: string;
        };
        Returns: {
          activity: string | null;
          actual_end: string | null;
          actual_start: string | null;
          actual_time_approximate: boolean;
          area_id: string | null;
          cancel_reason: string | null;
          completed_at: string | null;
          created_at: string;
          description: string | null;
          engagement_origin: string;
          expectations: string | null;
          group_id: string | null;
          host_notified: boolean | null;
          id: string;
          intervention: string | null;
          lead_manager_id: string;
          no_action_reason: string | null;
          outcomes: string | null;
          planned_end: string | null;
          planned_start: string | null;
          preparation: string | null;
          prior_engagement_id: string | null;
          process_id: string | null;
          purposes: string[];
          recommendations: string | null;
          reflection: string | null;
          status: string;
          title: string;
          updated_at: string;
          workforce_feedback: string | null;
        }[];
        SetofOptions: {
          from: "*";
          to: "engagements";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      verify_reference: {
        Args: { expected: string; id: string };
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
