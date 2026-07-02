namespace UniversityManagementSystem.API.Models
{
    public class ExamResult
    {
        public int ResultId { get; set; }
        public int ExamId { get; set; }
        public int StudentId { get; set; }
        public int MarksObtained { get; set; }
    }
}
