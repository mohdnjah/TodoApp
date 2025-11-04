using System;
using TodoApp.Data.DTOs;
using TaskEntity = TodoApp.Domain.Entities.Task;

namespace TodoApp.Data.Mappings
{
    public static class TaskMapping
    {
        public static TaskEntity ToEntity(this CreateTaskDto dto)
        {
            return new TaskEntity
            {
                Title = dto.Title,
                Description = dto.Description,
                CreatedDate = DateTime.UtcNow,
                DueDate = dto.DueDate,
                Priority = dto.Priority,
                Status = dto.Status,
                Size = dto.Size
            };
        }

        public static TaskDto ToDto(this TaskEntity entity)
        {
            return new TaskDto
            {
                Id = entity.Id,
                Title = entity.Title,
                Description = entity.Description,
                CreatedDate = entity.CreatedDate,
                DueDate = entity.DueDate,
                Priority = entity.Priority,
                Status = entity.Status,
                Size = entity.Size
            };
        }

        public static TaskEntity UpdateFromDto(this TaskEntity entity, UpdateTaskDto dto)
        {
            entity.Title = dto.Title;
            entity.Description = dto.Description;
            entity.DueDate = dto.DueDate;
            entity.Priority = dto.Priority;
            entity.Status = dto.Status;
            entity.Size = dto.Size;
            return entity;
        }
    }
}

