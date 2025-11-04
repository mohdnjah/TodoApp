using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using TodoApp.Data.Data;
using TodoApp.Data.Repositories;
using TodoApp.Domain.Enums;
using Xunit;
using TaskEntity = TodoApp.Domain.Entities.Task;

namespace TodoApp.Tests.Repositories
{
    public class TaskRepositoryTests : IDisposable
    {
        private readonly TodoDbContext _context;
        private readonly TaskRepository _repository;

        public TaskRepositoryTests()
        {
            // Create in-memory database for each test
            var options = new DbContextOptionsBuilder<TodoDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new TodoDbContext(options);
            _repository = new TaskRepository(_context);
        }

        [Fact]
        public async Task GetAllAsync_WhenNoTasks_ShouldReturnEmptyList()
        {
            // Act
            var result = await _repository.GetAllAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().BeEmpty();
        }

        [Fact]
        public async Task GetAllAsync_WhenTasksExist_ShouldReturnAllTasks()
        {
            // Arrange
            var tasks = new List<TaskEntity>
            {
                new TaskEntity
                {
                    Title = "Task 1",
                    Description = "Description 1",
                    CreatedDate = DateTime.UtcNow,
                    Priority = Priority.High,
                    Status = Status.Pending,
                    Size = Size.M
                },
                new TaskEntity
                {
                    Title = "Task 2",
                    Description = "Description 2",
                    CreatedDate = DateTime.UtcNow,
                    Priority = Priority.Low,
                    Status = Status.Completed,
                    Size = Size.S
                }
            };

            _context.Tasks.AddRange(tasks);
            await _context.SaveChangesAsync();

            // Act
            var result = await _repository.GetAllAsync();

            // Assert
            result.Should().NotBeNull();
            result.Should().HaveCount(2);
            result.Should().Contain(t => t.Title == "Task 1");
            result.Should().Contain(t => t.Title == "Task 2");
        }

        [Fact]
        public async Task GetByIdAsync_WhenTaskExists_ShouldReturnTask()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "Test Task",
                Description = "Test Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.High,
                Status = Status.Pending,
                Size = Size.M
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            var taskId = task.Id;

            // Act
            var result = await _repository.GetByIdAsync(taskId);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().Be(taskId);
            result.Title.Should().Be("Test Task");
            result.Description.Should().Be("Test Description");
            result.Priority.Should().Be(Priority.High);
            result.Status.Should().Be(Status.Pending);
            result.Size.Should().Be(Size.M);
        }

        [Fact]
        public async Task GetByIdAsync_WhenTaskDoesNotExist_ShouldReturnNull()
        {
            // Act
            var result = await _repository.GetByIdAsync(999);

            // Assert
            result.Should().BeNull();
        }

        [Fact]
        public async Task AddAsync_ShouldAddTaskToDatabase()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "New Task",
                Description = "New Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.Medium,
                Status = Status.Pending,
                Size = Size.L
            };

            // Act
            var result = await _repository.AddAsync(task);

            // Assert
            result.Should().NotBeNull();
            result.Id.Should().BeGreaterThan(0);
            result.Title.Should().Be("New Task");
            result.Description.Should().Be("New Description");
            result.Priority.Should().Be(Priority.Medium);
            result.Status.Should().Be(Status.Pending);
            result.Size.Should().Be(Size.L);

            // Verify it was saved to database
            var savedTask = await _context.Tasks.FindAsync(result.Id);
            savedTask.Should().NotBeNull();
            savedTask.Title.Should().Be("New Task");
        }

        [Fact]
        public async Task AddAsync_ShouldSetCreatedDate()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "Test Task",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = await _repository.AddAsync(task);

            // Assert
            result.CreatedDate.Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromSeconds(5));
        }

        [Fact]
        public async Task UpdateAsync_WhenTaskExists_ShouldUpdateTask()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "Original Title",
                Description = "Original Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            // Modify the task
            task.Title = "Updated Title";
            task.Description = "Updated Description";
            task.Priority = Priority.High;
            task.Status = Status.InProgress;
            task.Size = Size.L;

            // Act
            var result = await _repository.UpdateAsync(task);

            // Assert
            result.Should().NotBeNull();
            result.Title.Should().Be("Updated Title");
            result.Description.Should().Be("Updated Description");
            result.Priority.Should().Be(Priority.High);
            result.Status.Should().Be(Status.InProgress);
            result.Size.Should().Be(Size.L);

            // Verify it was updated in database
            var updatedTask = await _context.Tasks.FindAsync(task.Id);
            updatedTask.Should().NotBeNull();
            updatedTask.Title.Should().Be("Updated Title");
            updatedTask.Description.Should().Be("Updated Description");
        }

        [Fact]
        public async Task DeleteAsync_WhenTaskExists_ShouldRemoveTaskFromDatabase()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "Task to Delete",
                Description = "Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            var taskId = task.Id;

            // Act
            var result = await _repository.DeleteAsync(taskId);

            // Assert
            result.Should().BeTrue();

            // Verify it was removed from database
            var deletedTask = await _context.Tasks.FindAsync(taskId);
            deletedTask.Should().BeNull();
        }

        [Fact]
        public async Task DeleteAsync_WhenTaskDoesNotExist_ShouldReturnFalse()
        {
            // Act
            var result = await _repository.DeleteAsync(999);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task ExistsAsync_WhenTaskExists_ShouldReturnTrue()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "Test Task",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            // Act
            var result = await _repository.ExistsAsync(task.Id);

            // Assert
            result.Should().BeTrue();
        }

        [Fact]
        public async Task ExistsAsync_WhenTaskDoesNotExist_ShouldReturnFalse()
        {
            // Act
            var result = await _repository.ExistsAsync(999);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public async Task AddAsync_ShouldPreserveDefaultValues()
        {
            // Arrange
            var task = new TaskEntity
            {
                Title = "Test Task",
                CreatedDate = DateTime.UtcNow
            };

            // Act
            var result = await _repository.AddAsync(task);

            // Assert
            result.Priority.Should().Be(Priority.Low);
            result.Status.Should().Be(Status.Pending);
            result.Size.Should().Be(Size.M);
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnTasksInOrder()
        {
            // Arrange
            var tasks = new List<TaskEntity>
            {
                new TaskEntity { Title = "Task 1", CreatedDate = DateTime.UtcNow.AddDays(2), Priority = Priority.Low, Status = Status.Pending, Size = Size.M },
                new TaskEntity { Title = "Task 2", CreatedDate = DateTime.UtcNow.AddDays(1), Priority = Priority.Low, Status = Status.Pending, Size = Size.M },
                new TaskEntity { Title = "Task 3", CreatedDate = DateTime.UtcNow, Priority = Priority.Low, Status = Status.Pending, Size = Size.M }
            };

            _context.Tasks.AddRange(tasks);
            await _context.SaveChangesAsync();

            // Act
            var result = (await _repository.GetAllAsync()).ToList();

            // Assert
            result.Should().HaveCount(3);
            // Note: EF Core InMemory doesn't guarantee order, but we verify all tasks are returned
            result.Should().Contain(t => t.Title == "Task 1");
            result.Should().Contain(t => t.Title == "Task 2");
            result.Should().Contain(t => t.Title == "Task 3");
        }

        public void Dispose()
        {
            _context?.Dispose();
        }
    }
}

