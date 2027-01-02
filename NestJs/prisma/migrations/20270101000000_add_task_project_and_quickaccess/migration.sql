-- AlterTable
ALTER TABLE "task" ADD COLUMN "project_id" BIGINT;

-- CreateTable
CREATE TABLE "quickaccess" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "quickaccess_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "quickaccess_user_id_idx" ON "quickaccess"("user_id");

-- CreateIndex
CREATE INDEX "task_project_id_idx" ON "task"("project_id");

-- AddForeignKey
ALTER TABLE "task" ADD CONSTRAINT "task_project_id_fkey"
    FOREIGN KEY ("project_id") REFERENCES "project"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quickaccess" ADD CONSTRAINT "quickaccess_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "user"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
