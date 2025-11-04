using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using TodoApp.Data.DTOs;
using TodoApp.Data.Mappings;
using TodoApp.Domain.Repositories;

namespace TodoApp.Data.Services
{
    public class TaskService : ITaskService
    {
        private readonly ITaskRepository _taskRepository;

        public TaskService(ITaskRepository taskRepository)
        {
            _taskRepository = taskRepository;
        }

        public async Task<IEnumerable<TaskDto>> GetAllTasksAsync()
        {
            var tasks = await _taskRepository.GetAllAsync();
            return tasks.Select(t => t.ToDto());
        }

        public async Task<TaskDto> GetTaskByIdAsync(int id)
        {
            var task = await _taskRepository.GetByIdAsync(id);
            return task?.ToDto();
        }

        public async Task<TaskDto> CreateTaskAsync(CreateTaskDto createTaskDto)
        {
            var task = createTaskDto.ToEntity();
            var createdTask = await _taskRepository.AddAsync(task);
            return createdTask.ToDto();
        }

        public async Task<TaskDto> UpdateTaskAsync(int id, UpdateTaskDto updateTaskDto)
        {
            var task = await _taskRepository.GetByIdAsync(id);
            if (task == null)
            {
                return null;
            }

            task.UpdateFromDto(updateTaskDto);
            var updatedTask = await _taskRepository.UpdateAsync(task);
            return updatedTask.ToDto();
        }

        public async Task<bool> DeleteTaskAsync(int id)
        {
            return await _taskRepository.DeleteAsync(id);
        }

        public async Task<bool> TaskExistsAsync(int id)
        {
            return await _taskRepository.ExistsAsync(id);
        }
    }
}

