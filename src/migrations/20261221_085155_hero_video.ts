/* eslint-disable @typescript-eslint/no-unused-vars -- generated file */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`site_settings\` ADD \`home_hero_video_id\` integer REFERENCES media(id);`)
  await db.run(sql`ALTER TABLE \`site_settings\` ADD \`home_hero_video_poster_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`site_settings_home_home_hero_video_idx\` ON \`site_settings\` (\`home_hero_video_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_home_home_hero_video_poster_idx\` ON \`site_settings\` (\`home_hero_video_poster_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_site_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`company_name\` text NOT NULL,
  	\`company_short_name\` text,
  	\`company_tagline\` text,
  	\`company_top_bar_text\` text,
  	\`company_established\` numeric NOT NULL,
  	\`company_city\` text,
  	\`company_address\` text NOT NULL,
  	\`company_email\` text NOT NULL,
  	\`company_header_phone\` text,
  	\`company_whatsapp\` text,
  	\`company_domain\` text,
  	\`company_business_hours\` text,
  	\`founder_name\` text,
  	\`founder_role\` text,
  	\`founder_photo_id\` integer,
  	\`founder_message\` text,
  	\`founder_background\` text,
  	\`home_hero_eyebrow\` text,
  	\`home_hero_line1\` text,
  	\`home_hero_line2\` text,
  	\`home_hero_accent\` text,
  	\`home_hero_text\` text,
  	\`home_hero_primary_label\` text,
  	\`home_hero_secondary_label\` text,
  	\`home_metal_families\` numeric,
  	\`home_range_eyebrow\` text,
  	\`home_range_heading\` text,
  	\`home_about_heading\` text,
  	\`home_about_text1\` text,
  	\`home_about_text2\` text,
  	\`home_about_image_id\` integer,
  	\`home_why_heading\` text,
  	\`home_steps_heading\` text,
  	\`home_industries_heading\` text,
  	\`home_blog_heading\` text,
  	\`home_cta_heading\` text,
  	\`home_cta_text\` text,
  	\`map_embed_url\` text,
  	\`privacy_text\` text,
  	\`analytics_id\` text,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`founder_photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`home_about_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_site_settings\`("id", "company_name", "company_short_name", "company_tagline", "company_top_bar_text", "company_established", "company_city", "company_address", "company_email", "company_header_phone", "company_whatsapp", "company_domain", "company_business_hours", "founder_name", "founder_role", "founder_photo_id", "founder_message", "founder_background", "home_hero_eyebrow", "home_hero_line1", "home_hero_line2", "home_hero_accent", "home_hero_text", "home_hero_primary_label", "home_hero_secondary_label", "home_metal_families", "home_range_eyebrow", "home_range_heading", "home_about_heading", "home_about_text1", "home_about_text2", "home_about_image_id", "home_why_heading", "home_steps_heading", "home_industries_heading", "home_blog_heading", "home_cta_heading", "home_cta_text", "map_embed_url", "privacy_text", "analytics_id", "updated_at", "created_at") SELECT "id", "company_name", "company_short_name", "company_tagline", "company_top_bar_text", "company_established", "company_city", "company_address", "company_email", "company_header_phone", "company_whatsapp", "company_domain", "company_business_hours", "founder_name", "founder_role", "founder_photo_id", "founder_message", "founder_background", "home_hero_eyebrow", "home_hero_line1", "home_hero_line2", "home_hero_accent", "home_hero_text", "home_hero_primary_label", "home_hero_secondary_label", "home_metal_families", "home_range_eyebrow", "home_range_heading", "home_about_heading", "home_about_text1", "home_about_text2", "home_about_image_id", "home_why_heading", "home_steps_heading", "home_industries_heading", "home_blog_heading", "home_cta_heading", "home_cta_text", "map_embed_url", "privacy_text", "analytics_id", "updated_at", "created_at" FROM \`site_settings\`;`)
  await db.run(sql`DROP TABLE \`site_settings\`;`)
  await db.run(sql`ALTER TABLE \`__new_site_settings\` RENAME TO \`site_settings\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`site_settings_founder_founder_photo_idx\` ON \`site_settings\` (\`founder_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_home_home_about_image_idx\` ON \`site_settings\` (\`home_about_image_id\`);`)
}
