namespace SaasFactory.Application.Common.Models;

public class Result<T>
{
    public bool Success { get; set; }
    public T? Data { get; set; }
    public string? Message { get; set; }
    public List<ValidationError>? Errors { get; set; }

    public static Result<T> Ok(T data, string? message = null) => new()
    {
        Success = true,
        Data = data,
        Message = message
    };

    public static Result<T> Fail(string message, List<ValidationError>? errors = null) => new()
    {
        Success = false,
        Message = message,
        Errors = errors
    };
}

public class Result
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public List<ValidationError>? Errors { get; set; }

    public static Result Ok(string? message = null) => new()
    {
        Success = true,
        Message = message
    };

    public static Result Fail(string message, List<ValidationError>? errors = null) => new()
    {
        Success = false,
        Message = message,
        Errors = errors
    };
}

public class ValidationError
{
    public string Field { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}
