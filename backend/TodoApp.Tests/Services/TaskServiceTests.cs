using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using FluentAssertions;
using Moq;
using TodoApp.Data.DTOs;
using TodoApp.Data.Services;
using TodoApp.Domain.Enums;
using TodoApp.Domain.Repositories;
using Xunit;
using TaskEntity = TodoApp.Domain.Entities.Task;

namespace TodoApp.Tests.Services
{
    public class TaskServiceTests
    {
        private readonly Mock<ITaskRepository> _mockRepository;
        private readonly TaskService _taskService;

        public TaskServiceTests()
        {
            _mockRepository = new Mock<ITaskRepository>();
            _taskService = new TaskService(_mockRepository.Object);
        }

        [Fact]
        public async Task GetAllTasksAsync_ShouldReturnAllTasksAsDtos()
        {
            // Arrange
            var tasks = new List<TaskEntity>
            {
                new TaskEntity
                {
                    Id = 1,
                    Title = "Test Task 1",
                    Description = "Description 1",
                    CreatedDate = DateTime.UtcNow,
                    Priority = Priority.High,
                    Status = Status.Pending,
                    Size = Size.M
                },
                new TaskEntity
                {
                    Id = 2,
                    Title = "Test Task 2",
                    Description = "Description 2",
                    CreatedDate = DateTime.UtcNow,
                    Priority = Priority.Low,
                    Status = Status.Completed,
                    Size = Size.S
                }
            };

            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(tasks);

            // Act
            var result = await _taskService.GetAllTasksAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(2);
            result.Should().AllBeOfType<TaskDto>();
            
            var resultList = result.ToList();
            resultList[0].Id.Should().Be(1);
            resultList[0].Title.Should().Be("Test Task 1");
            resultList[1].Id.Should().Be(2);
            resultList[1].Title.Should().Be("Test Task 2");
            
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetTaskByIdAsync_WhenTaskExists_ShouldReturnTaskDto()
        {
            // Arrange
            var task = new TaskEntity
            {
                Id = 1,
                Title = "Test Task",
                Description = "Test Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.High,
                Status = Status.Pending,
                Size = Size.M
            };

            _mockRepository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(task);

            // Act
            var result = await _taskService.GetTaskByIdAsync(1);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().Be(1);
            result.Title.Should().Be("Test Task");
            result.Description.Should().Be("Test Description");
            result.Priority.Should().Be(Priority.High);
            result.Status.Should().Be(Status.Pending);
            result.Size.Should().Be(Size.M);
            
            _mockRepository.Verify(r => r.GetByIdAsync(1), Times.Once);
        }

        [Fact]
        public async Task GetTaskByIdAsync_WhenTaskDoesNotExist_ShouldReturnNull()
        {
            // Arrange
            _mockRepository.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((TaskEntity)null);

            // Act
            var result = await _taskService.GetTaskByIdAsync(999);

            // Assert
            result.Should().BeNull();
            _mockRepository.Verify(r => r.GetByIdAsync(999), Times.Once);
        }

        [Fact]
        public async Task CreateTaskAsync_ShouldCreateAndReturnTaskDto()
        {
            // Arrange
            var createDto = new CreateTaskDto
            {
                Title = "New Task",
                Description = "New Description",
                DueDate = DateTime.UtcNow.AddDays(7),
                Priority = Priority.Medium,
                Status = Status.Pending,
                Size = Size.L
            };

            var createdTask = new TaskEntity
            {
                Id = 1,
                Title = "New Task",
                Description = "New Description",
                CreatedDate = DateTime.UtcNow,
                DueDate = DateTime.UtcNow.AddDays(7),
                Priority = Priority.Medium,
                Status = Status.Pending,
                Size = Size.L
            };

            _mockRepository.Setup(r => r.AddAsync(It.IsAny<TaskEntity>())).ReturnsAsync(createdTask);

            // Act
            var result = await _taskService.CreateTaskAsync(createDto);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().Be(1);
            result.Title.Should().Be("New Task");
            result.Description.Should().Be("New Description");
            result.Priority.Should().Be(Priority.Medium);
            result.Status.Should().Be(Status.Pending);
            result.Size.Should().Be(Size.L);
            
            _mockRepository.Verify(r => r.AddAsync(It.IsAny<TaskEntity>()), Times.Once);
        }

        [Fact]
        public async Task UpdateTaskAsync_WhenTaskExists_ShouldUpdateAndReturnTaskDto()
        {
            // Arrange
            var existingTask = new TaskEntity
            {
                Id = 1,
                Title = "Old Title",
                Description = "Old Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            var updateDto = new UpdateTaskDto
            {
                Title = "Updated Title",
                Description = "Updated Description",
                Priority = Priority.High,
                Status = Status.InProgress,
                Size = Size.L
            };

            _mockRepository.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(existingTask);
            _mockRepository.Setup(r => r.UpdateAsync(It.IsAny<TaskEntity>())).ReturnsAsync(existingTask);

            // Act
            var result = await _taskService.UpdateTaskAsync(1, updateDto);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().Be(1);
            existingTask.Title.Should().Be("Updated Title");
            existingTask.Description.Should().Be("Updated Description");
            existingTask.Priority.Should().Be(Priority.High);
            existingTask.Status.Should().Be(Status.InProgress);
            existingTask.Size.Should().Be(Size.L);
            
            _mockRepository.Verify(r => r.GetByIdAsync(1), Times.Once);
            _mockRepository.Verify(r => r.UpdateAsync(It.IsAny<TaskEntity>()), Times.Once);
        }

        [Fact]
        public async Task UpdateTaskAsync_WhenTaskDoesNotExist_ShouldReturnNull()
        {
            // Arrange
            var updateDto = new UpdateTaskDto
            {
                Title = "Updated Title",
                Description = "Updated Description"
            };

            _mockRepository.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((TaskEntity)null);

            // Act
            var result = await _taskService.UpdateTaskAsync(999, updateDto);

            // Assert
            result.Should().BeNull();
            _mockRepository.Verify(r => r.GetByIdAsync(999), Times.Once);
            _mockRepository.Verify(r => r.UpdateAsync(It.IsAny<TaskEntity>()), Times.Never);
        }

        [Fact]
        public async Task DeleteTaskAsync_WhenTaskExists_ShouldReturnTrue()
        {
            // Arrange
            _mockRepository.Setup(r => r.DeleteAsync(1)).ReturnsAsync(true);

            // Act
            var result = await _taskService.DeleteTaskAsync(1);

            // Assert
            result.Should().BeTrue();
            _mockRepository.Verify(r => r.DeleteAsync(1), Times.Once);
        }

        [Fact]
        public async Task DeleteTaskAsync_WhenTaskDoesNotExist_ShouldReturnFalse()
        {
            // Arrange
            _mockRepository.Setup(r => r.DeleteAsync(999)).ReturnsAsync(false);

            // Act
            var result = await _taskService.DeleteTaskAsync(999);

            // Assert
            result.Should().BeFalse();
            _mockRepository.Verify(r => r.DeleteAsync(999), Times.Once);
        }

        [Fact]
        public async Task TaskExistsAsync_WhenTaskExists_ShouldReturnTrue()
        {
            // Arrange
            _mockRepository.Setup(r => r.ExistsAsync(1)).ReturnsAsync(true);

            // Act
            var result = await _taskService.TaskExistsAsync(1);

            // Assert
            result.Should().BeTrue();
            _mockRepository.Verify(r => r.ExistsAsync(1), Times.Once);
        }

        [Fact]
        public async Task TaskExistsAsync_WhenTaskDoesNotExist_ShouldReturnFalse()
        {
            // Arrange
            _mockRepository.Setup(r => r.ExistsAsync(999)).ReturnsAsync(false);

            // Act
            var result = await _taskService.TaskExistsAsync(999);

            // Assert
            result.Should().BeFalse();
            _mockRepository.Verify(r => r.ExistsAsync(999), Times.Once);
        }
    }
}

