namespace UniversityManagementSystem.API.Models
{
    public class Course
    {
        public int CourseId { get; set; }
        public string CourseTitle { get; set; } = string.Empty;
        public int CreditHours { get; set; }
        public int DepartmentId { get; set; }
    }
}
