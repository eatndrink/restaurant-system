export interface ReportCategory {
  id: string
  name: string
  isActive: boolean
}

export interface CreateReportCategoryRequest {
  name: string
}

export interface UpdateReportCategoryRequest {
  name?: string
  isActive?: boolean
}
