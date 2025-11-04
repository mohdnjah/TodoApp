using System;
using TodoApp.Domain.Enums;

namespace TodoApp.Data.DTOs
{
    public class CreateTaskDto
    {
        public string Title { get; set; }
        public string Description { get; set; }
        public DateTime? DueDate { get; set; }
        public Priority Priority { get; set; } = Priority.Low;
        public Status Status { get; set; } = Status.Pending;
        public Size Size { get; set; } = Size.M;
    }
}

