from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, get_jwt_identity, jwt_required, get_jwt
from config import Config
from models import db, User, Admin, Package, Booking, Rating
import pandas as pd
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas


app = Flask(__name__)
app.config.from_object(Config)

CORS(app)

db.init_app(app)
jwt = JWTManager(app)

@app.route("/")
def home():
    return {"message" : "CaterEase Backend Running"}

@app.route("/signup", methods=["POST"])
def signup():
    data = request.json

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return jsonify({"message": "Email already registered"}), 400

    new_user = User(
        name=name,
        email=email,
        password=password,
        phone=phone
    )

    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"}), 201

@app.route("/admin/signup", methods=["POST"])
def admin_signup():
    data = request.json

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    secret_code = data.get("secret_code")

    if secret_code != app.config["ADMIN_SECRET_CODE"]:
        return jsonify({"message": "Invalid admin secret code"}), 403

    existing_admin = Admin.query.filter_by(email=email).first()

    if existing_admin:
        return jsonify({"message": "Admin email already registered"}), 400

    new_admin = Admin(
        name=name,
        email=email,
        password=password
    )

    db.session.add(new_admin)
    db.session.commit()

    return jsonify({"message": "Admin registered successfully"}), 201

@app.route("/admin/login", methods=["POST"])
def admin_login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    admin = Admin.query.filter_by(email=email).first()

    if not admin:
        return jsonify({"message": "Admin not found"}), 404

    if admin.password != password:
        return jsonify({"message": "Invalid password"}), 401

    access_token = create_access_token(
        identity=str(admin.id),
        additional_claims={"role": "admin"}
    )

    return jsonify({
        "message": "Admin login successful",
        "token": access_token,
        "admin": {
            "id": admin.id,
            "name": admin.name,
            "email": admin.email
        }
    }), 200

@app.route("/packages", methods=["POST"])
@jwt_required()
def create_package():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    data = request.json

    name = data.get("name")
    description = data.get("description")
    price_per_pax = data.get("price_per_pax")
    image = data.get("image")

    new_package = Package(
        name=name,
        description=description,
        price_per_pax=price_per_pax,
        image=image
    )

    db.session.add(new_package)
    db.session.commit()

    return jsonify({"message": "Package created successfully"}), 201

@app.route("/packages", methods=["GET"])
def get_packages():
    packages = Package.query.all()

    package_list = []

    for package in packages:
        package_list.append({
            "id": package.id,
            "name": package.name,
            "description": package.description,
            "price_per_pax": package.price_per_pax,
            "image": package.image
        })

    return jsonify(package_list), 200

@app.route("/packages/<int:package_id>", methods=["GET"])
def get_package_details(package_id):
    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    ratings = Rating.query.filter_by(package_id=package_id).all()

    total_ratings = len(ratings)

    if total_ratings > 0:
        average_rating = sum(r.rating for r in ratings) / total_ratings
    else:
        average_rating = 0

    return jsonify({
        "id": package.id,
        "name": package.name,
        "description": package.description,
        "price_per_pax": package.price_per_pax,
        "image": package.image,
        "average_rating": round(average_rating, 1),
        "total_ratings": total_ratings
    }), 200

@app.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.password != password:
        return jsonify({"message": "Invalid password"}), 401

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Login successful",
        "token": access_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }), 200

@app.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    current_user_id = get_jwt_identity()

    user = User.query.get(current_user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    return jsonify({
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone
    }), 200

@app.route("/bookings", methods=["POST"])
@jwt_required()
def create_booking():
    current_user_id = get_jwt_identity()
    data = request.json

    package_id = data.get("package_id")
    date = data.get("date")
    time = data.get("time")
    location = data.get("location")
    pax = data.get("pax")

    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    total_price = float(package.price_per_pax) * int(pax)

    new_booking = Booking(
        user_id=current_user_id,
        package_id=package_id,
        date=date,
        time=time,
        location=location,
        pax=pax,
        total_price=total_price
    )

    db.session.add(new_booking)
    db.session.commit()

    return jsonify({
        "message": "Booking created successfully",
        "booking": {
            "id": new_booking.id,
            "user_id": new_booking.user_id,
            "package_id": new_booking.package_id,
            "date": new_booking.date,
            "time": new_booking.time,
            "location": new_booking.location,
            "pax": new_booking.pax,
            "total_price": new_booking.total_price
        }
    }), 201

@app.route("/bookings", methods=["GET"])
@jwt_required()
def get_my_bookings():
    current_user_id = get_jwt_identity()

    bookings = Booking.query.filter_by(user_id=current_user_id).all()

    booking_list = []

    for booking in bookings:
        package = Package.query.get(booking.package_id)

        booking_list.append({
            "id": booking.id,
            "package_id": booking.package_id,
            "package_name": package.name if package else "Unknown Package",
            "date": booking.date,
            "time": booking.time,
            "location": booking.location,
            "pax": booking.pax,
            "total_price": booking.total_price
        })

    return jsonify(booking_list), 200

@app.route("/admin/bookings", methods=["GET"])
@jwt_required()
def admin_get_all_bookings():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    bookings = Booking.query.all()
    booking_list = []

    for booking in bookings:
        user = User.query.get(booking.user_id)
        package = Package.query.get(booking.package_id)

        booking_list.append({
            "id": booking.id,
            "user_id": booking.user_id,
            "user_name": user.name if user else "Unknown User",
            "package_id": booking.package_id,
            "package_name": package.name if package else "Unknown Package",
            "date": booking.date,
            "time": booking.time,
            "location": booking.location,
            "pax": booking.pax,
            "total_price": booking.total_price
        })

    return jsonify(booking_list), 200

@app.route("/admin/bookings/<int:booking_id>", methods=["DELETE"])
@jwt_required()
def admin_delete_booking(booking_id):
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({"message": "Booking not found"}), 404

    db.session.delete(booking)
    db.session.commit()

    return jsonify({"message": "Booking deleted successfully by admin"}), 200

@app.route("/bookings/<int:booking_id>", methods=["DELETE"])
@jwt_required()
def delete_booking(booking_id):
    current_user_id = get_jwt_identity()

    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({"message": "Booking not found"}), 404

    if str(booking.user_id) != str(current_user_id):
        return jsonify({"message": "Unauthorized to delete this booking"}), 403

    db.session.delete(booking)
    db.session.commit()

    return jsonify({"message": "Booking deleted successfully"}), 200

@app.route("/bookings/<int:booking_id>", methods=["PUT"])
@jwt_required()
def update_booking(booking_id):
    current_user_id = get_jwt_identity()

    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({"message": "Booking not found"}), 404

    if str(booking.user_id) != str(current_user_id):
        return jsonify({"message": "Unauthorized to update this booking"}), 403

    data = request.json

    package_id = data.get("package_id", booking.package_id)
    date = data.get("date", booking.date)
    time = data.get("time", booking.time)
    location = data.get("location", booking.location)
    pax = data.get("pax", booking.pax)

    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    total_price = float(package.price_per_pax) * int(pax)

    booking.package_id = package_id
    booking.date = date
    booking.time = time
    booking.location = location
    booking.pax = pax
    booking.total_price = total_price

    db.session.commit()

    return jsonify({
        "message": "Booking updated successfully",
        "booking": {
            "id": booking.id,
            "user_id": booking.user_id,
            "package_id": booking.package_id,
            "date": booking.date,
            "time": booking.time,
            "location": booking.location,
            "pax": booking.pax,
            "total_price": booking.total_price
        }
    }), 200

@app.route("/ratings", methods=["POST"])
@jwt_required()
def create_rating():
    current_user_id = get_jwt_identity()
    data = request.json

    package_id = data.get("package_id")
    rating_value = data.get("rating")
    comment = data.get("comment")

    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    new_rating = Rating(
        user_id=current_user_id,
        package_id=package_id,
        rating=rating_value,
        comment=comment
    )

    db.session.add(new_rating)
    db.session.commit()

    return jsonify({"message": "Rating submitted successfully"}), 201

@app.route("/packages/<int:package_id>/ratings", methods=["GET"])
def get_package_ratings(package_id):
    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    ratings = Rating.query.filter_by(package_id=package_id).all()

    rating_list = []

    for r in ratings:
        user = User.query.get(r.user_id)

        rating_list.append({
            "id": r.id,
            "user_id": r.user_id,
            "user_name": user.name if user else "Unknown User",
            "package_id": r.package_id,
            "rating": r.rating,
            "comment": r.comment
        })

    return jsonify(rating_list), 200

@app.route("/admin/bookings/<int:booking_id>", methods=["PUT"])
@jwt_required()
def admin_update_booking(booking_id):
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    booking = Booking.query.get(booking_id)

    if not booking:
        return jsonify({"message": "Booking not found"}), 404

    data = request.json

    package_id = data.get("package_id", booking.package_id)
    date = data.get("date", booking.date)
    time = data.get("time", booking.time)
    location = data.get("location", booking.location)
    pax = data.get("pax", booking.pax)

    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    total_price = float(package.price_per_pax) * int(pax)

    booking.package_id = package_id
    booking.date = date
    booking.time = time
    booking.location = location
    booking.pax = pax
    booking.total_price = total_price

    db.session.commit()

    return jsonify({
        "message": "Booking updated successfully by admin",
        "booking": {
            "id": booking.id,
            "user_id": booking.user_id,
            "package_id": booking.package_id,
            "date": booking.date,
            "time": booking.time,
            "location": booking.location,
            "pax": booking.pax,
            "total_price": booking.total_price
        }
    }), 200

@app.route("/admin/packages/<int:package_id>", methods=["PUT"])
@jwt_required()
def admin_update_package(package_id):
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    data = request.json

    package.name = data.get("name", package.name)
    package.description = data.get("description", package.description)
    package.price_per_pax = data.get("price_per_pax", package.price_per_pax)
    package.image = data.get("image", package.image)

    db.session.commit()

    return jsonify({
        "message": "Package updated successfully",
        "package": {
            "id": package.id,
            "name": package.name,
            "description": package.description,
            "price_per_pax": package.price_per_pax,
            "image": package.image
        }
    }), 200

@app.route("/admin/packages/<int:package_id>", methods=["DELETE"])
@jwt_required()
def admin_delete_package(package_id):
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    package = Package.query.get(package_id)

    if not package:
        return jsonify({"message": "Package not found"}), 404

    db.session.delete(package)
    db.session.commit()

    return jsonify({"message": "Package deleted successfully"}), 200

@app.route("/admin/reports/bookings", methods=["GET"])
@jwt_required()
def admin_booking_report():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")

    if not start_date or not end_date:
        return jsonify({"message": "start_date and end_date are required"}), 400

    bookings = Booking.query.filter(
        Booking.date >= start_date,
        Booking.date <= end_date
    ).all()

    report_data = []

    for booking in bookings:
        user = User.query.get(booking.user_id)
        package = Package.query.get(booking.package_id)

        report_data.append({
            "booking_id": booking.id,
            "user_name": user.name if user else "Unknown User",
            "package_name": package.name if package else "Unknown Package",
            "date": booking.date,
            "time": booking.time,
            "location": booking.location,
            "pax": booking.pax,
            "total_price": booking.total_price
        })

    return jsonify(report_data), 200

@app.route("/admin/reports/bookings/excel", methods=["GET"])
@jwt_required()
def export_booking_report_excel():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")

    if not start_date or not end_date:
        return jsonify({"message": "start_date and end_date are required"}), 400

    bookings = Booking.query.filter(
        Booking.date >= start_date,
        Booking.date <= end_date
    ).all()

    report_data = []

    for booking in bookings:
        user = User.query.get(booking.user_id)
        package = Package.query.get(booking.package_id)

        report_data.append({
            "Booking ID": booking.id,
            "User Name": user.name if user else "Unknown User",
            "Package Name": package.name if package else "Unknown Package",
            "Date": booking.date,
            "Time": booking.time,
            "Location": booking.location,
            "Pax": booking.pax,
            "Total Price": booking.total_price
        })

    df = pd.DataFrame(report_data)

    output = BytesIO()

    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Bookings Report")

    output.seek(0)

    return send_file(
        output,
        as_attachment=True,
        download_name="booking_report.xlsx",
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

@app.route("/admin/reports/bookings/pdf", methods=["GET"])
@jwt_required()
def export_booking_report_pdf():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({"message": "Admins only"}), 403

    start_date = request.args.get("start_date")
    end_date = request.args.get("end_date")

    if not start_date or not end_date:
        return jsonify({"message": "start_date and end_date are required"}), 400

    bookings = Booking.query.filter(
        Booking.date >= start_date,
        Booking.date <= end_date
    ).all()

    output = BytesIO()
    pdf = canvas.Canvas(output, pagesize=letter)
    width, height = letter

    y = height - 40

    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, "CaterEase Booking Report")
    y -= 25

    pdf.setFont("Helvetica", 10)
    pdf.drawString(50, y, f"Date Range: {start_date} to {end_date}")
    y -= 25

    if not bookings:
        pdf.drawString(50, y, "No bookings found for this date range.")
    else:
        for booking in bookings:
            user = User.query.get(booking.user_id)
            package = Package.query.get(booking.package_id)

            line = (
                f"Booking ID: {booking.id} | "
                f"User: {user.name if user else 'Unknown'} | "
                f"Package: {package.name if package else 'Unknown'} | "
                f"Date: {booking.date} | "
                f"Time: {booking.time} | "
                f"Location: {booking.location} | "
                f"Pax: {booking.pax} | "
                f"Total: RM {booking.total_price}"
            )

            pdf.drawString(50, y, line[:120])
            y -= 20

            if y < 50:
                pdf.showPage()
                y = height - 40
                pdf.setFont("Helvetica", 10)

    pdf.save()
    output.seek(0)

    return send_file(
        output,
        as_attachment=True,
        download_name="booking_report.pdf",
        mimetype="application/pdf"
    )

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True)