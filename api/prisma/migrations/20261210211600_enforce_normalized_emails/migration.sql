-- Prevent duplicate addresses that differ only by surrounding whitespace or case.
CREATE UNIQUE INDEX "users_normalized_email_key"
ON "users"(lower(trim("email")));

DROP INDEX "email_change_requests_user_id_idx";
CREATE UNIQUE INDEX "email_change_requests_user_id_key"
ON "email_change_requests"("user_id");
