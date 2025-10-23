using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontends", policy =>
    {
        policy.WithOrigins(
            "http://localhost:3000",
            "http://localhost:4200",
            "http://localhost:4201"
        )
        .AllowCredentials()
        .AllowAnyHeader()
        .AllowAnyMethod();
    });
});
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.Cookie.Name = ".MultiApp.Session";
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.IdleTimeout = TimeSpan.FromHours(2);
});

var app = builder.Build();

app.UseCors("AllowFrontends");
app.UseSession();

const string VALID_PHONE = "1234567890";
const string VALID_OTP = "000000";
const string VALID_EMAIL = "admin@test.com";
const string VALID_PASSWORD = "admin123";
app.MapPost("/api/auth/login-phone", (LoginPhoneRequest request, HttpContext context) =>
{
    if (request.Phone == VALID_PHONE && request.Otp == VALID_OTP)
    {
        context.Session.SetString("UserId", Guid.NewGuid().ToString());
        context.Session.SetString("UserName", "John Doe");
        context.Session.SetString("UserRole", "User");
        context.Session.SetString("LoginMethod", "Phone");

        return Results.Ok(new AuthResponse(
            Success: true,
            Message: "Login successful",
            User: new UserInfo(
                Name: "John Doe",
                Role: "User"
            )
        ));
    }

    return Results.Unauthorized();
});
app.MapPost("/api/auth/login-email", (LoginEmailRequest request, HttpContext context) =>
{
    if (request.Email == VALID_EMAIL && request.Password == VALID_PASSWORD)
    {
        context.Session.SetString("UserId", Guid.NewGuid().ToString());
        context.Session.SetString("UserName", "Admin User");
        context.Session.SetString("UserRole", "Admin");
        context.Session.SetString("LoginMethod", "Email");

        return Results.Ok(new AuthResponse(
            Success: true,
            Message: "Login successful",
            User: new UserInfo(
                Name: "Admin User",
                Role: "Admin"
            )
        ));
    }

    return Results.Unauthorized();
});
app.MapGet("/api/auth/session", (HttpContext context) =>
{
    var userName = context.Session.GetString("UserName");
    var userRole = context.Session.GetString("UserRole");

    if (!string.IsNullOrEmpty(userName))
    {
        return Results.Ok(new SessionResponse(
            Authenticated: true,
            User: new UserInfo(
                Name: userName,
                Role: userRole ?? "User"
            )
        ));
    }

    return Results.Ok(new SessionResponse(
        Authenticated: false,
        User: null
    ));
});
app.MapPost("/api/auth/logout", (HttpContext context) =>
{
    context.Session.Clear();
    return Results.Ok(new { message = "Logged out successfully" });
});
app.MapGet("/", () => new {
    status = "Backend API running",
    endpoints = new[] {
        "POST /api/auth/login-phone",
        "POST /api/auth/login-email",
        "GET /api/auth/session",
        "POST /api/auth/logout"
    }
});

app.Run("http://0.0.0.0:5000");
record LoginPhoneRequest(string Phone, string Otp);
record LoginEmailRequest(string Email, string Password);
record UserInfo(string Name, string Role);
record AuthResponse(bool Success, string Message, UserInfo User);
record SessionResponse(bool Authenticated, UserInfo? User = null);
