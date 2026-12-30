CREATE TABLE "academic_years" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"year_name" varchar(255) NOT NULL,
	CONSTRAINT "academic_years_year_name_unique" UNIQUE("year_name")
);
--> statement-breakpoint
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"position" text NOT NULL,
	"resume_url" text,
	"cover_letter" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "branches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"department_id" uuid NOT NULL,
	"branch_name" varchar(255) NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "challenge_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"challenge_name" varchar(255) NOT NULL,
	CONSTRAINT "challenge_types_challenge_name_unique" UNIQUE("challenge_name")
);
--> statement-breakpoint
CREATE TABLE "companies" (
	"user_id" uuid,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" varchar(255) NOT NULL,
	"address" text,
	"website" varchar(255),
	"hr_name" varchar(255),
	"hr_contact_number" varchar(255),
	"hr_email" varchar(255),
	"created_at" timestamp,
	CONSTRAINT "companies_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "company_mentors" (
	"user_id" uuid,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"mentor_name" varchar(255) NOT NULL,
	"designation" varchar(255),
	"contact_number" varchar(255),
	"email" varchar(255),
	CONSTRAINT "company_mentors_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "daily_work_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"work_date" date,
	"hours_worked" numeric,
	"task_performed" text,
	"status" varchar(255),
	"remarks" text,
	"created_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"department_name" varchar(255) NOT NULL,
	"description" text,
	CONSTRAINT "departments_department_name_unique" UNIQUE("department_name")
);
--> statement-breakpoint
CREATE TABLE "divisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"division_name" varchar(255) NOT NULL,
	CONSTRAINT "divisions_division_name_unique" UNIQUE("division_name")
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"document_type_id" uuid NOT NULL,
	"title" varchar(255),
	"uploaded_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "document_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type_name" varchar(255) NOT NULL,
	CONSTRAINT "document_types_type_name_unique" UNIQUE("type_name")
);
--> statement-breakpoint
CREATE TABLE "faculty_mentors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"designation" varchar(255),
	"office_email" varchar(255),
	"phone" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bucket_name" varchar(255) NOT NULL,
	"object_key" text NOT NULL,
	"original_filename" varchar(255) NOT NULL,
	"mime_type" varchar(255) NOT NULL,
	"size_bytes" integer NOT NULL,
	"uploaded_at" timestamp DEFAULT now() NOT NULL,
	"entity_type" varchar(255),
	"entity_id" uuid
);
--> statement-breakpoint
CREATE TABLE "final_feedback" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"overall_experience" integer,
	"key_learnings" text,
	"suggestions" text,
	"student_declaration" boolean,
	"submission_date" date
);
--> statement-breakpoint
CREATE TABLE "internship_modes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mode_name" varchar(255) NOT NULL,
	CONSTRAINT "internship_modes_mode_name_unique" UNIQUE("mode_name")
);
--> statement-breakpoint
CREATE TABLE "internships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"company_id" uuid NOT NULL,
	"company_mentor_id" uuid,
	"faculty_mentor_id" uuid,
	"internship_mode_id" uuid,
	"internship_type_id" uuid,
	"internship_status_id" uuid,
	"internship_domain" varchar(255),
	"start_date" date,
	"end_date" date,
	"duration" varchar(255),
	"stipend" numeric,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "internship_statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status_name" varchar(255) NOT NULL,
	CONSTRAINT "internship_statuses_status_name_unique" UNIQUE("status_name")
);
--> statement-breakpoint
CREATE TABLE "internship_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type_name" varchar(255) NOT NULL,
	CONSTRAINT "internship_types_type_name_unique" UNIQUE("type_name")
);
--> statement-breakpoint
CREATE TABLE "learning_outcomes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"new_skills" text,
	"software_tools" text,
	"certifications" text,
	"workshops" text,
	"github_repository" varchar(255),
	"documentation_link" varchar(255),
	"demo_link" varchar(255),
	"presentation_link" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "mentor_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"weekly_report_id" uuid NOT NULL,
	"company_mentor_id" uuid,
	"review_date" date,
	"mentor_feedback" text,
	"mentor_suggestions" text,
	"mentor_rating" integer,
	"reviewed" boolean
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" varchar(255),
	"message" text,
	"is_read" boolean,
	"created_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"project_title" varchar(255) NOT NULL,
	"project_description" text,
	"module_assigned" varchar(255),
	"expected_completion_date" date,
	"current_progress" numeric,
	"completion_percentage" numeric,
	"created_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "project_statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status_name" varchar(255) NOT NULL,
	CONSTRAINT "project_statuses_status_name_unique" UNIQUE("status_name")
);
--> statement-breakpoint
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role_name" varchar(255) NOT NULL,
	"description" text,
	CONSTRAINT "roles_role_name_unique" UNIQUE("role_name")
);
--> statement-breakpoint
CREATE TABLE "semesters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"semester_name" varchar(255) NOT NULL,
	CONSTRAINT "semesters_semester_name_unique" UNIQUE("semester_name")
);
--> statement-breakpoint
CREATE TABLE "student_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"challenge_type_id" uuid,
	"description" text,
	"support_required" text,
	"created_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "student_statuses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status_name" varchar(255) NOT NULL,
	"description" text,
	CONSTRAINT "student_statuses_status_name_unique" UNIQUE("status_name")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"roll_number" varchar(255),
	"university_registration_number" varchar(255),
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"mobile_number" varchar(255),
	"date_of_birth" date,
	"gender" varchar(255),
	"address" text,
	"department_id" uuid,
	"branch_id" uuid,
	"academic_year_id" uuid,
	"division_id" uuid,
	"semester_id" uuid,
	"student_status_id" uuid,
	"faculty_mentor_id" uuid,
	"role_id" uuid,
	"image_url" text,
	"refresh_token" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_roll_number_unique" UNIQUE("roll_number"),
	CONSTRAINT "users_university_registration_number_unique" UNIQUE("university_registration_number"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "weekly_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"internship_id" uuid NOT NULL,
	"project_id" uuid,
	"week_number" integer,
	"reporting_from" date,
	"reporting_to" date,
	"total_hours_worked" numeric,
	"working_days" integer,
	"attendance_percentage" numeric,
	"leave_taken" integer,
	"leave_reason" text,
	"key_tasks_completed" text,
	"technologies_used" json,
	"deliverables_submitted" text,
	"skills_learned" text,
	"ongoing_tasks" text,
	"target_goals" text,
	"project_status_id" uuid,
	"submitted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "branches" ADD CONSTRAINT "branches_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "companies" ADD CONSTRAINT "companies_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "company_mentors" ADD CONSTRAINT "company_mentors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "company_mentors" ADD CONSTRAINT "company_mentors_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_work_logs" ADD CONSTRAINT "daily_work_logs_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_document_type_id_document_types_id_fk" FOREIGN KEY ("document_type_id") REFERENCES "public"."document_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "faculty_mentors" ADD CONSTRAINT "faculty_mentors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "final_feedback" ADD CONSTRAINT "final_feedback_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_student_id_users_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_company_mentor_id_company_mentors_id_fk" FOREIGN KEY ("company_mentor_id") REFERENCES "public"."company_mentors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_faculty_mentor_id_faculty_mentors_id_fk" FOREIGN KEY ("faculty_mentor_id") REFERENCES "public"."faculty_mentors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_internship_mode_id_internship_modes_id_fk" FOREIGN KEY ("internship_mode_id") REFERENCES "public"."internship_modes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_internship_type_id_internship_types_id_fk" FOREIGN KEY ("internship_type_id") REFERENCES "public"."internship_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "internships" ADD CONSTRAINT "internships_internship_status_id_internship_statuses_id_fk" FOREIGN KEY ("internship_status_id") REFERENCES "public"."internship_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_outcomes" ADD CONSTRAINT "learning_outcomes_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mentor_reviews" ADD CONSTRAINT "mentor_reviews_weekly_report_id_weekly_reports_id_fk" FOREIGN KEY ("weekly_report_id") REFERENCES "public"."weekly_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mentor_reviews" ADD CONSTRAINT "mentor_reviews_company_mentor_id_company_mentors_id_fk" FOREIGN KEY ("company_mentor_id") REFERENCES "public"."company_mentors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_challenges" ADD CONSTRAINT "student_challenges_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_challenges" ADD CONSTRAINT "student_challenges_challenge_type_id_challenge_types_id_fk" FOREIGN KEY ("challenge_type_id") REFERENCES "public"."challenge_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_branch_id_branches_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."branches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_academic_year_id_academic_years_id_fk" FOREIGN KEY ("academic_year_id") REFERENCES "public"."academic_years"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_division_id_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "public"."divisions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_semester_id_semesters_id_fk" FOREIGN KEY ("semester_id") REFERENCES "public"."semesters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_student_status_id_student_statuses_id_fk" FOREIGN KEY ("student_status_id") REFERENCES "public"."student_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_faculty_mentor_id_faculty_mentors_id_fk" FOREIGN KEY ("faculty_mentor_id") REFERENCES "public"."faculty_mentors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_reports" ADD CONSTRAINT "weekly_reports_internship_id_internships_id_fk" FOREIGN KEY ("internship_id") REFERENCES "public"."internships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_reports" ADD CONSTRAINT "weekly_reports_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_reports" ADD CONSTRAINT "weekly_reports_project_status_id_project_statuses_id_fk" FOREIGN KEY ("project_status_id") REFERENCES "public"."project_statuses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "application_position" ON "applications" USING btree ("student_id","company_id","position");--> statement-breakpoint
CREATE INDEX "application_company" ON "applications" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "companyMentors_companyId_idx" ON "company_mentors" USING btree ("company_id");--> statement-breakpoint
CREATE UNIQUE INDEX "dailyWorkLogs_internshipId_workDate_idx" ON "daily_work_logs" USING btree ("internship_id","work_date");--> statement-breakpoint
CREATE INDEX "documents_internshipId_idx" ON "documents" USING btree ("internship_id");--> statement-breakpoint
CREATE UNIQUE INDEX "facultyMentors_userId_idx" ON "faculty_mentors" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "finalFeedback_internshipId_idx" ON "final_feedback" USING btree ("internship_id");--> statement-breakpoint
CREATE INDEX "internships_studentId_idx" ON "internships" USING btree ("student_id");--> statement-breakpoint
CREATE INDEX "internships_facultyMentorId_idx" ON "internships" USING btree ("faculty_mentor_id");--> statement-breakpoint
CREATE INDEX "internships_companyMentorId_idx" ON "internships" USING btree ("company_mentor_id");--> statement-breakpoint
CREATE INDEX "internships_companyId_idx" ON "internships" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "learningOutcomes_internshipId_idx" ON "learning_outcomes" USING btree ("internship_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mentorReviews_weeklyReportId_idx" ON "mentor_reviews" USING btree ("weekly_report_id");--> statement-breakpoint
CREATE INDEX "notifications_userId_isRead_createdAt_idx" ON "notifications" USING btree ("user_id","is_read","created_at");--> statement-breakpoint
CREATE INDEX "projects_internshipId_idx" ON "projects" USING btree ("internship_id");--> statement-breakpoint
CREATE INDEX "studentChallenges_internshipId_idx" ON "student_challenges" USING btree ("internship_id");--> statement-breakpoint
CREATE INDEX "users_roleId_idx" ON "users" USING btree ("role_id");--> statement-breakpoint
CREATE INDEX "users_departmentId_idx" ON "users" USING btree ("department_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_refreshToken_idx" ON "users" USING btree ("refresh_token");--> statement-breakpoint
CREATE UNIQUE INDEX "weeklyReports_internshipId_weekNumber_idx" ON "weekly_reports" USING btree ("internship_id","week_number");--> statement-breakpoint
CREATE INDEX "weeklyReports_projectId_idx" ON "weekly_reports" USING btree ("project_id");