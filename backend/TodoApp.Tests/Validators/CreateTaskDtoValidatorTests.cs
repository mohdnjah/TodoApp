using FluentAssertions;
using TodoApp.Data.DTOs;
using TodoApp.Data.Validators;
using TodoApp.Domain.Enums;
using Xunit;

namespace TodoApp.Tests.Validators
{
    public class CreateTaskDtoValidatorTests
    {
        private readonly CreateTaskDtoValidator _validator;

        public CreateTaskDtoValidatorTests()
        {
            _validator = new CreateTaskDtoValidator();
        }

        [Fact]
        public void Validate_WhenTitleIsEmpty_ShouldHaveValidationError()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = string.Empty,
                Description = "Description",
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Title" && e.ErrorMessage == "Title is required.");
        }

        [Fact]
        public void Validate_WhenTitleIsNull_ShouldHaveValidationError()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = null,
                Description = "Description",
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Title" && e.ErrorMessage == "Title is required.");
        }

        [Fact]
        public void Validate_WhenTitleExceedsMaxLength_ShouldHaveValidationError()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = new string('A', 201), // 201 characters
                Description = "Description",
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Title" && e.ErrorMessage == "Title must not exceed 200 characters.");
        }

        [Fact]
        public void Validate_WhenTitleIsExactlyMaxLength_ShouldBeValid()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = new string('A', 200), // Exactly 200 characters
                Description = "Description",
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
        }

        [Fact]
        public void Validate_WhenDescriptionExceedsMaxLength_ShouldHaveValidationError()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = "Valid Title",
                Description = new string('A', 1001), // 1001 characters
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeFalse();
            result.Errors.Should().Contain(e => e.PropertyName == "Description" && e.ErrorMessage == "Description must not exceed 1000 characters.");
        }

        [Fact]
        public void Validate_WhenDescriptionIsExactlyMaxLength_ShouldBeValid()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = "Valid Title",
                Description = new string('A', 1000), // Exactly 1000 characters
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
        }

        [Fact]
        public void Validate_WhenDescriptionIsEmpty_ShouldBeValid()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = "Valid Title",
                Description = string.Empty,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
        }

        [Fact]
        public void Validate_WhenDescriptionIsNull_ShouldBeValid()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = "Valid Title",
                Description = null,
                Priority = Priority.Low,
                Status = Status.Pending,
                Size = Size.M
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
        }

        [Fact]
        public void Validate_WhenAllFieldsAreValid_ShouldBeValid()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = "Valid Title",
                Description = "Valid Description",
                DueDate = System.DateTime.UtcNow.AddDays(7),
                Priority = Priority.High,
                Status = Status.Pending,
                Size = Size.L
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
            result.Errors.Should().BeEmpty();
        }

        [Fact]
        public void Validate_ShouldUseDefaultValues()
        {
            // Arrange
            var dto = new CreateTaskDto
            {
                Title = "Valid Title"
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
            dto.Priority.Should().Be(Priority.Low);
            dto.Status.Should().Be(Status.Pending);
            dto.Size.Should().Be(Size.M);
        }
    }
}

