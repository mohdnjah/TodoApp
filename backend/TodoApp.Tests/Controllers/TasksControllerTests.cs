using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Moq;
using TodoApp.Api.Controllers;
using TodoApp.Data.DTOs;
using TodoApp.Data.Services;
using TodoApp.Domain.Enums;
using Xunit;

namespace TodoApp.Tests.Controllers
{
    public class TasksControllerTests
    {
        private readonly Mock<ITaskService> _mockService;
        private readonly TasksController _controller;

        public TasksControllerTests()
        {
            _mockService = new Mock<ITaskService>();
            _controller = new TasksController(_mockService.Object);
        }

        [Fact]
        public async Task GetTasks_ShouldReturnOkResultWithTasks()
        {
            // Arrange
            var tasks = new List<TaskDto>
            {
                new TaskDto
                {
                    Id = 1,
                    Title = "Task 1",
                    Description = "Description 1",
                    CreatedDate = DateTime.UtcNow,
                    Priority = Priority.High,
                    Status = Status.Pending,
                    Size = Size.M
                },
                new TaskDto
                {
                    Id = 2,
                    Title = "Task 2",
                    Description = "Description 2",
                    CreatedDate = DateTime.UtcNow,
                    Priority = Priority.Low,
                    Status = Status.Completed,
                    Size = Size.S
                }
            };

            _mockService.Setup(s => s.GetAllTasksAsync()).ReturnsAsync(tasks);

            // Act
            var result = await _controller.GetTasks();

            // Assert
            result.Should().NotBeNull();
            var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
            var returnedTasks = okResult.Value.Should().BeAssignableTo<IEnumerable<TaskDto>>().Subject;
            returnedTasks.Should().HaveCount(2);
            
            _mockService.Verify(s => s.GetAllTasksAsync(), Times.Once);
        }

        [Fact]
        public async Task GetTask_WhenTaskExists_ShouldReturnOkResultWithTask()
        {
            // Arrange
            var task = new TaskDto
            {
                Id = 1,
                Title = "Test Task",
                Description = "Test Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.High,
                Status = Status.Pending,
                Size = Size.M
            };

            _mockService.Setup(s => s.GetTaskByIdAsync(1)).ReturnsAsync(task);

            // Act
            var result = await _controller.GetTask(1);

            // Assert
            result.Should().NotBeNull();
            var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
            var returnedTask = okResult.Value.Should().BeOfType<TaskDto>().Subject;
            returnedTask.Id.Should().Be(1);
            returnedTask.Title.Should().Be("Test Task");
            
            _mockService.Verify(s => s.GetTaskByIdAsync(1), Times.Once);
        }

        [Fact]
        public async Task GetTask_WhenTaskDoesNotExist_ShouldReturnNotFound()
        {
            // Arrange
            _mockService.Setup(s => s.GetTaskByIdAsync(999)).ReturnsAsync((TaskDto)null);

            // Act
            var result = await _controller.GetTask(999);

            // Assert
            result.Should().NotBeNull();
            result.Result.Should().BeOfType<NotFoundResult>();
            
            _mockService.Verify(s => s.GetTaskByIdAsync(999), Times.Once);
        }

        [Fact]
        public async Task CreateTask_ShouldReturnCreatedAtActionWithTask()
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

            var createdTask = new TaskDto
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

            _mockService.Setup(s => s.CreateTaskAsync(createDto)).ReturnsAsync(createdTask);

            // Act
            var result = await _controller.CreateTask(createDto);

            // Assert
            result.Should().NotBeNull();
            var createdAtActionResult = result.Result.Should().BeOfType<CreatedAtActionResult>().Subject;
            createdAtActionResult.ActionName.Should().Be(nameof(_controller.GetTask));
            createdAtActionResult.RouteValues["id"].Should().Be(1);
            var returnedTask = createdAtActionResult.Value.Should().BeOfType<TaskDto>().Subject;
            returnedTask.Id.Should().Be(1);
            returnedTask.Title.Should().Be("New Task");
            
            _mockService.Verify(s => s.CreateTaskAsync(createDto), Times.Once);
        }

        [Fact]
        public async Task UpdateTask_WhenTaskExists_ShouldReturnNoContent()
        {
            // Arrange
            var updateDto = new UpdateTaskDto
            {
                Title = "Updated Title",
                Description = "Updated Description",
                Priority = Priority.High,
                Status = Status.InProgress,
                Size = Size.L
            };

            var updatedTask = new TaskDto
            {
                Id = 1,
                Title = "Updated Title",
                Description = "Updated Description",
                CreatedDate = DateTime.UtcNow,
                Priority = Priority.High,
                Status = Status.InProgress,
                Size = Size.L
            };

            _mockService.Setup(s => s.UpdateTaskAsync(1, updateDto)).ReturnsAsync(updatedTask);

            // Act
            var result = await _controller.UpdateTask(1, updateDto);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeOfType<NoContentResult>();
            
            _mockService.Verify(s => s.UpdateTaskAsync(1, updateDto), Times.Once);
        }

        [Fact]
        public async Task UpdateTask_WhenTaskDoesNotExist_ShouldReturnNotFound()
        {
            // Arrange
            var updateDto = new UpdateTaskDto
            {
                Title = "Updated Title",
                Description = "Updated Description"
            };

            _mockService.Setup(s => s.UpdateTaskAsync(999, updateDto)).ReturnsAsync((TaskDto)null);

            // Act
            var result = await _controller.UpdateTask(999, updateDto);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeOfType<NotFoundResult>();
            
            _mockService.Verify(s => s.UpdateTaskAsync(999, updateDto), Times.Once);
        }

        [Fact]
        public async Task DeleteTask_WhenTaskExists_ShouldReturnNoContent()
        {
            // Arrange
            _mockService.Setup(s => s.DeleteTaskAsync(1)).ReturnsAsync(true);

            // Act
            var result = await _controller.DeleteTask(1);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeOfType<NoContentResult>();
            
            _mockService.Verify(s => s.DeleteTaskAsync(1), Times.Once);
        }

        [Fact]
        public async Task DeleteTask_WhenTaskDoesNotExist_ShouldReturnNotFound()
        {
            // Arrange
            _mockService.Setup(s => s.DeleteTaskAsync(999)).ReturnsAsync(false);

            // Act
            var result = await _controller.DeleteTask(999);

            // Assert
            result.Should().NotBeNull();
            result.Should().BeOfType<NotFoundResult>();
            
            _mockService.Verify(s => s.DeleteTaskAsync(999), Times.Once);
        }
    }
}

