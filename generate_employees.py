import csv
import random

cities = [
    "Hyderabad",
    "Bangalore",
    "Chennai",
    "Mumbai",
    "Delhi",
    "Pune",
    "Kolkata",
    "Ahmedabad"
]

departments = [
    "Engineering",
    "HR",
    "Finance",
    "Marketing",
    "Sales",
    "Support",
    "Operations",
    "Security"
]

with open("employees.csv", "w", newline="", encoding="utf-8") as file:
    writer = csv.writer(file)

    writer.writerow([
        "id",
        "name",
        "email",
        "city",
        "age",
        "department",
        "salary"
    ])

    for i in range(1, 10001):
        writer.writerow([
            i,
            f"Employee{i}",
            f"employee{i}@example.com",
            random.choice(cities),
            random.randint(21, 60),
            random.choice(departments),
            random.randint(25000, 150000)
        ])

print("employees.csv generated successfully!")