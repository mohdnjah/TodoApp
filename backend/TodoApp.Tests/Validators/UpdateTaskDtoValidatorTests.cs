using FluentAssertions;
using TodoApp.Data.DTOs;
using TodoApp.Data.Validators;
using TodoApp.Domain.Enums;
using Xunit;

namespace TodoApp.Tests.Validators
{
    public class UpdateTaskDtoValidatorTests
    {
        private readonly UpdateTaskDtoValidator _validator;

        public UpdateTaskDtoValidatorTests()
        {
            _validator = new UpdateTaskDtoValidator();
        }

        [Fact]
        public void Validate_WhenTitleIsEmpty_ShouldHaveValidationError()
        {
            // Arrange
            var dto = new UpdateTaskDto
            {
                Title = string.Empty,
                Description = "Description"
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
            var dto = new UpdateTaskDto
            {
                Title = null,
                Description = "Description"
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
            var dto = new UpdateTaskDto
            {
                Title = new string('A', 201), // 201 characters
                Description = "Description"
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
            var dto = new UpdateTaskDto
            {
                Title = new string('A', 200), // Exactly 200 characters
                Description = "Description"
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
            var dto = new UpdateTaskDto
            {
                Title = "Valid Title",
                Description = new string('A', 1001) // 1001 characters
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
            var dto = new UpdateTaskDto
            {
                Title = "Valid Title",
                Description = new string('A', 1000) // Exactly 1000 characters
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
            var dto = new UpdateTaskDto
            {
                Title = "Valid Title",
                Description = string.Empty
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
            var dto = new UpdateTaskDto
            {
                Title = "Valid Title",
                Description = null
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
            var dto = new UpdateTaskDto
            {
                Title = "Valid Title",
                Description = "Valid Description",
                DueDate = System.DateTime.UtcNow.AddDays(7),
                Priority = Priority.High,
                Status = Status.InProgress,
                Size = Size.L
            };

            // Act
            var result = _validator.Validate(dto);

            // Assert
            result.IsValid.Should().BeTrue();
            result.Errors.Should().BeEmpty();
        }
    }
}

