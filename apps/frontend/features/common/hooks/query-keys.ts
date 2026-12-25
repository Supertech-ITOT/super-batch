import { BatchAuditSearchRequest } from "@/features/audit/types/audit.types";
import { BatchStatus } from "@/features/batch/types/batch.types";
import { InsightPeriod } from "@/features/dashboard/type/dashboard.types";
import { UserSearchRequest } from "@/features/manager/user/types/user.types";
import { RecipeStatus } from "@/features/recipe/recipe/types/recipe.types";
import { ReportFilterRequest } from "@/features/report/types/report.types";
import { ConsumptionReportRequest } from "@/features/report/types/consumption-report.types";
import { OnOffReportRequest } from "@/features/report/types/on-off-report.types";

export const queryKeys = {
  plants: {
    all: ["plants"] as const,
    list: () => ["plants", "list"] as const,
    detail: (id: number) => ["plants", "detail", id] as const,
  },

  areas: {
    all: ["areas"] as const,
    list: () => ["areas", "list"] as const,
    detail: (id: number) => ["areas", "detail", id] as const,
    byPlant: (plantId: number) => ["areas", "plant", plantId] as const,
  },

  units: {
    all: ["units"] as const,
    list: () => ["units", "list"] as const,
    detail: (id: number) => ["units", "detail", id] as const,
    byArea: (areaId: number) => ["units", "area", areaId] as const,
  },

  equipments: {
    all: ["equipments"] as const,
    list: () => ["equipments", "list"] as const,
    detail: (id: number) => ["equipments", "detail", id] as const,
    byUnit: (unitId: number) => ["equipments", "unit", unitId] as const,
  },

  materials: {
    all: ["materials"] as const,
    list: () => ["materials", "list"] as const,
    detail: (id: number) => ["materials", "detail", id] as const,
  },

  parameters: {
    all: ["parameters"] as const,
    list: () => ["parameters", "list"] as const,
    detail: (id: number) => ["parameters", "detail", id] as const,
  },

  checkParameters: {
    all: ["checkParameters"] as const,
    list: () => ["checkParameters", "list"] as const,
    detail: (id: number) => ["checkParameters", "detail", id] as const,
  },

  actions: {
    all: ["actions"] as const,
    list: () => ["actions", "list"] as const,
    detail: (id: number) => ["actions", "detail", id] as const,
  },

  transitions: {
    all: ["transitions"] as const,
    list: () => ["transitions", "list"] as const,
    detail: (id: number) => ["transitions", "detail", id] as const,
  },

  messages: {
    all: ["messages"] as const,
    list: () => ["messages", "list"] as const,
    detail: (id: number) => ["messages", "detail", id] as const,
  },

  plantHierarchy: {
    all: ["plant-hierarchy"] as const,
  },

  equipmentHierarchy: {
    all: ["equipment-hierarchy"] as const,
  },

  modules: {
    all: ["modules"] as const,
  },

  permissions: {
    all: ["permissions"] as const,
  },

  opcuaTestConnection: {
    all: ["opcuaTestConnection"] as const,
  },

  roles: {
    all: ["roles"] as const,
    list: () => ["roles", "list"] as const,
    detail: (id: number) => ["roles", "detail", id] as const,
  },

  users: {
    all: ["users"] as const,
    list: () => ["users", "list"] as const,
    page: (request: UserSearchRequest) => ["users", "page", request] as const,
    detail: (id: number) => ["users", "detail", id] as const,
    current: () => ["users", "me"] as const,
  },

  recipes: {
    all: ["recipes"] as const,
    list: () => ["recipes", "list"] as const,
    detail: (id: number) => ["recipes", "detail", id] as const,
    byMaterialAndStatus: (materialId: number, status: RecipeStatus) => ["recipes", "by-material-and-status", materialId, status] as const,
    equipmentMapping: (recipeId: number, unitId: number) => ["recipes", "equipment-mapping", recipeId, unitId] as const,
  },

  recipeSOPs: {
    all: ["recipe-sops"] as const,
    list: () => ["recipe-sops", "list"] as const,
    detail: (id: number) => ["recipe-sops", "detail", id] as const,
    byRecipe: (recipeId: number) => ["recipe-sops", "recipe", recipeId] as const,
    summaryByRecipe: (recipeId: number) => ["recipe-sops", "recipe", recipeId, "summary"] as const,
  },

  controlRecipes: {
    all: ["control-recipes"] as const,
    list: () => ["control-recipes", "list"] as const,
    detail: (id: number) => ["control-recipes", "detail", id] as const,
    equipmentMapping: (recipeId: number, unitId: number) => ["control-recipes", "equipment-mapping", recipeId, unitId] as const,
  },

  controlRecipeSOPs: {
    all: ["control-recipe-sops"] as const,
    list: () => ["control-recipe-sops", "list"] as const,
    detail: (id: number) => ["control-recipe-sops", "detail", id] as const,

    byControlRecipe: (recipeId: number) => ["control-recipe-sops", "control-recipe", recipeId] as const,

    summaryByControlRecipe: (recipeId: number) => ["control-recipe-sops", "control-recipe", recipeId, "summary"] as const,
  },

  license: {
    all: ["license"] as const,
  },

  setups: {
    all: ["setups"] as const,
  },

  applications: {
    all: ["applications"] as const,
  },

  audits: {
    all: ["audits"] as const,
    lists: () => ["audits", "list"] as const,
    list: (request: BatchAuditSearchRequest) => ["audits", "list", request] as const,
    detail: (id: number) => ["audits", "detail", id] as const,
  },

  metadata: {
    all: ["metadata"] as const,
    uomTypes: () => ["metadata", "uom-types"] as const,
    materialTypes: () => ["metadata", "material-types"] as const,
    batchAuditActions: () => ["metadata", "batch-audit-action"] as const,
    recipeStatusTypes: () => ["metadata", "recipe-status-types"] as const,
  },

  dashboard: {
    all: ["dashboard"] as const,
    status: (period: InsightPeriod) => ["dashboard", "status", period] as const,
    activeBatch: () => ["dashboard", "active-batch"] as const,
    scheduledBatch: () => ["dashboard", "scheduled-batch"] as const,
    productionInsights: (period: InsightPeriod) => ["dashboard", "production-insights", period] as const,
    batchThroughput: (period: InsightPeriod) => ["dashboard", "batch-throughput", period] as const,
  },

  batches: {
    all: ["batches"] as const,
    abortDetails: (batchId: number) => ["batches", "abort-details", batchId] as const,
    info: (batchId: number) => ["batches", "info", batchId] as const,
    currentStep: (batchId: number) => ["batches", "info", batchId, "current-step"] as const,
    allStepInfo: (batchId: number) => ["batches", "all", "info", batchId] as const,
    progress: (batchId: number) => ["batches", "progress", batchId] as const,
    batchNosByStatuses: (statuses: BatchStatus[]) => ["batches", "batch-nos", [...statuses].sort()] as const,
  },

  batchChecks: {
    all: ["batch-checks"] as const,
    byBatchId: (batchId: number) => ["batch-checks", batchId] as const,
  },

  materialCorrection: {
    all: ["material-correction"] as const,
    byBatchId: (batchId: number) => ["material-correction", batchId] as const,
  },

  reports: {
    all: ["reports"] as const,
    batches: {
      all: ["reports", "batches"] as const,
      lists: () => ["reports", "batches", "list"] as const,
      list: (request: ReportFilterRequest) => ["reports", "batches", "list", request] as const,
      details: () => ["reports", "batches", "detail"] as const,
      detail: (id: number) => ["reports", "batches", "detail", id] as const,
      sops: (id: number) => ["reports", "batches", id, "sops"] as const,
      materialQuantity: (id: number) => ["reports", "batches", id, "material-quantity"] as const,
      parameterValue: (id: number) => ["reports", "batches", id, "parameter-value"] as const,
      qualityCheck: (id: number) => ["reports", "batches", id, "quality-check"] as const,
    },
    consumption: (request: ConsumptionReportRequest | null) => ["reports", "consumption", request] as const,
    onOff: (request: OnOffReportRequest | null) => ["reports", "on-off", request] as const,
  },

  reportsExport: {
    all: ["reports-export"] as const,
    productionReport: (request: ReportFilterRequest) => ["reports-export", "production-report", request] as const,
    batchReport: (id: number) => ["reports-export", "batch-report", id] as const,
    metadata: ["reports-export", "metadata"] as const,
  },

  controlModules: {
    all: ["control-modules"] as const,
    list: () => [...queryKeys.controlModules.all, "list"] as const,
    detail: (id: number) => [...queryKeys.controlModules.all, "detail", id] as const,
    byEquipment: (equipmentId: number) => [...queryKeys.controlModules.all, "equipment", equipmentId] as const,
  },

  tags: {
    all: ["tags"] as const,
    list: () => [...queryKeys.tags.all, "list"] as const,
    detail: (id: number) => [...queryKeys.tags.all, "detail", id] as const,
    byControlModule: (controlModuleId: number) => [...queryKeys.tags.all, "control-module", controlModuleId] as const,
  },

  opcuaServerConfigs: {
    all: ["opcuaServerConfigs"] as const,
    list: () => [...queryKeys.opcuaServerConfigs.all, "list"] as const,
    detail: (id: number) => [...queryKeys.opcuaServerConfigs.all, "detail", id] as const,
    status: (ids: number[]) => [...queryKeys.opcuaServerConfigs.all, "status", [...ids].sort((a, b) => a - b)] as const,
  },

  reportsConfiguration: {
    logo: () => ["reports", "configuration", "logo"],
  },
} as const;
