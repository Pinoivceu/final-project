CREATE INDEX "lands_mandorId_idx" ON "lands"("mandorId");

CREATE INDEX "plants_landId_status_idx" ON "plants"("landId", "status");

CREATE INDEX "treatment_logs_landId_executionDate_idx"
ON "treatment_logs"("landId", "executionDate");

CREATE INDEX "treatment_logs_mandorId_idx" ON "treatment_logs"("mandorId");

CREATE INDEX "treatment_documentations_treatmentLogId_idx"
ON "treatment_documentations"("treatmentLogId");

CREATE INDEX "harvests_landId_harvestDate_idx"
ON "harvests"("landId", "harvestDate");

CREATE INDEX "tasks_mandorId_status_dueDate_idx"
ON "tasks"("mandorId", "status", "dueDate");

CREATE INDEX "tasks_landId_status_idx" ON "tasks"("landId", "status");
