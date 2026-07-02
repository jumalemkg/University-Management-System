namespace UniversityManagementSystem.API.Models
{
    public class Report
    {
        public int ReportId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? ReportType { get; set; }
        public DateTime? GeneratedDate { get; set; }
        public int GeneratedBy { get; set; }
    }
}
