IF DB_ID(N'StockistDB') IS NULL
BEGIN
    EXEC(N'CREATE DATABASE StockistDB');
END;
GO

USE StockistDB;
GO

CREATE TABLE Users (
    UserId INT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT GETDATE()
);
GO

CREATE TABLE Stockists (
    StockistId INT IDENTITY(1,1) PRIMARY KEY,
    StockistName NVARCHAR(150) NOT NULL,
    Email NVARCHAR(150) NULL,
    Phone NVARCHAR(15) NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Stockists_IsActive DEFAULT 1
);
GO

CREATE TABLE Products (
    ProductId INT IDENTITY(1,1) PRIMARY KEY,
    ProductName NVARCHAR(150) NOT NULL,
    Rate DECIMAL(18,2) NOT NULL,
    IsActive BIT NOT NULL CONSTRAINT DF_Products_IsActive DEFAULT 1,
    CONSTRAINT CK_Products_Rate CHECK (Rate >= 0)
);
GO

CREATE TABLE Orders (
    OrderId INT IDENTITY(1,1) PRIMARY KEY,
    OrderNumber NVARCHAR(50) NOT NULL UNIQUE,
    OrderDate DATE NOT NULL,
    StockistId INT NOT NULL,
    CreatedByUserId INT NOT NULL,
    TotalAmount DECIMAL(18,2) NOT NULL CONSTRAINT DF_Orders_Total DEFAULT 0,
    Remarks NVARCHAR(500) NULL,
    CreatedAt DATETIME2 NOT NULL CONSTRAINT DF_Orders_CreatedAt DEFAULT GETDATE(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_Orders_Stockists FOREIGN KEY (StockistId) REFERENCES Stockists(StockistId),
    CONSTRAINT FK_Orders_Users FOREIGN KEY (CreatedByUserId) REFERENCES Users(UserId),
    CONSTRAINT CK_Orders_Total CHECK (TotalAmount >= 0)
);
GO

CREATE TABLE OrderDetails (
    OrderDetailId INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL,
    Rate DECIMAL(18,2) NOT NULL,
    Amount DECIMAL(18,2) NOT NULL,
    CONSTRAINT FK_OrderDetails_Orders FOREIGN KEY (OrderId) REFERENCES Orders(OrderId),
    CONSTRAINT FK_OrderDetails_Products FOREIGN KEY (ProductId) REFERENCES Products(ProductId),
    CONSTRAINT CK_OrderDetails_Qty CHECK (Quantity > 0),
    CONSTRAINT CK_OrderDetails_Rate CHECK (Rate >= 0),
    CONSTRAINT CK_OrderDetails_Amount CHECK (Amount >= 0)
);
GO

CREATE INDEX IX_Orders_StockistId ON Orders(StockistId);
CREATE INDEX IX_OrderDetails_OrderId ON OrderDetails(OrderId);
GO

INSERT INTO Stockists (StockistName, Email, Phone) VALUES
(N'ABC Pharma Distributors', N'abc@example.com', N'9876543210'),
(N'XYZ Medical Traders', N'xyz@example.com', N'9876543211'),
(N'City Health Supplies', N'city@example.com', N'9876543212');
GO

INSERT INTO Products (ProductName, Rate) VALUES
(N'Product A', 120.00),
(N'Product B', 200.00),
(N'Product C', 150.00),
(N'Product D', 80.00),
(N'Product E', 350.00);
GO

PRINT 'StockistDB created. The backend will create the demo user securely on first startup.';
GO
