-- Run only against the existing Dragon Up database after platform schema creation.
BEGIN;
set search_path to dragon_up, public;
insert into users (email,display_name,password_hash,status,fan_active,created_at,updated_at)
select email,coalesce(nullif(name,''),split_part(email,'@',1)),"passwordHash",case when "isActive" then 'active' else 'deactivated' end,false,"createdAt","updatedAt" from public."Admin" on conflict do nothing;
insert into user_roles(user_id,role_key) select u.id,case a.role::text when 'SUPER_ADMIN' then 'super_admin' else 'team_manager' end from public."Admin" a join users u on u.email=a.email::public.citext where a.role::text in ('SUPER_ADMIN','GUILD_MANAGER') on conflict do nothing;
insert into users(ff_uid,display_name,avatar_url,status,fan_active,created_at,updated_at) select uid,name,avatar,case when "isActive" then 'active' else 'deactivated' end,false,"createdAt","updatedAt" from public."GuildMember" on conflict do nothing;
insert into player_profiles(user_id,ign,ff_level,current_rank,guild_role,bio,showcase_url,updated_at) select u.id,coalesce(nullif(g.nickname,''),g.name),g.level,g.rank,case g.role when 'GUILD_LEADER' then 'leader' when 'ACTING_GUILD_LEADER' then 'co_leader' when 'OFFICER' then 'manager' else 'member' end,g.about,g."profileScreenshot",g."updatedAt" from public."GuildMember" g join users u on u.ff_uid=g.uid on conflict do nothing;
insert into user_roles(user_id,role_key) select u.id,'guild_member' from public."GuildMember" g join users u on u.ff_uid=g.uid on conflict do nothing;
insert into content_items(id,kind,title,body,media_url,data,status,pinned,publish_at,created_at,updated_at)
select md5('news:'||id)::uuid,'announcement',title,content,"coverImage",jsonb_build_object('slug',slug,'excerpt',excerpt,'category',category,'author', "authorName",'featured',"isFeatured"),case when status='PUBLISHED' then 'published' else 'draft' end,"isPinned","publishedAt","createdAt","updatedAt" from public."NewsArticle" on conflict do nothing;
insert into content_items(id,kind,title,body,media_url,data,status,sort,created_at,updated_at)
select md5('team:'||id)::uuid,'team_member',name,bio,image,jsonb_build_object('role',role,'skills',skills,'favoriteGame',"favoriteGame",'socialLink',"socialLink"),case when "isActive" then 'published' else 'unpublished' end,"displayOrder","createdAt","updatedAt" from public."TeamMember" on conflict do nothing;
insert into settings(key,value) select 'legacy.'||key,to_jsonb(value) from public."SiteSetting" on conflict do nothing;
insert into dragon_up._migrations(name) values ('014_import_dragon_up.sql') on conflict do nothing;
COMMIT;
