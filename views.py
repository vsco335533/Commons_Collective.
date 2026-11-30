from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from functools import wraps
import json

# Create a Blueprint instead of importing app
main = Blueprint('main', __name__)

# Note: We still need Register and db for the joinus route.
# We will import them inside the function to avoid circular imports during blueprint definitions, 
# or ensure they are available from app without circularity.
@main.route('/')
def home():
    return render_template('index.html')

@main.route('/ideology')
def ideology():
    return render_template('ideology.html')

@main.route('/program')
def program():
    return render_template('program.html')

@main.route('/declaration')
def declaration():
    return render_template('declaration.html')

@main.route('/copyfarleft')
def copyfarleft():
    return render_template('copyfarleft.html')

@main.route('/commons-labour-license')
def commons_labour_license():
    return render_template('commons_labour_license.html')

@main.route('/manifesto')
def manifesto():
    return render_template('manifesto.html')

@main.route('/praxis-camp')
def Praxis_camp_redirect():
    return redirect(url_for('main.Camps'))

@main.route('/Camps')
def Camps():
    return render_template('Camps.html')

@main.route('/joinus', methods=['GET', 'POST'])
def joinus():
    from app import db, Register # Local import to fix circularity
    if request.method == 'POST':
        name = request.form.get('name')
        email = request.form.get('email')
        phone = request.form.get('phone', '') # Optional
        college_name = request.form.get('college_name', '') # Maps to 'Skills' in new UI
        location = request.form.get('location', '')
        how_did_you_know = request.form.get('how_did_you_know', '')
        say_something = request.form.get('say_something', '') # Maps to 'Why' in new UI
        source = request.form.get('source', 'joinus') # Default to joinus if not specified
        
        # Capture all form data in extra_data
        extra_data = json.dumps(request.form.to_dict())
        
        if name and email:
            user = Register(name=name, email=email, phone=phone, college_name=college_name, location=location, how_did_you_know=how_did_you_know, say_something=say_something, source=source, extra_data=extra_data)
            db.session.add(user)
            db.session.commit()
            flash('Thank you for reaching out. Your submission has been received.', 'success')
            return redirect(url_for('main.joinus'))
        flash('Please provide both your name and email address.', 'error')
    return render_template('joinus.html')

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'admin_id' not in session:
            return redirect(url_for('main.login'))
        return f(*args, **kwargs)
    return decorated_function

@main.route('/login', methods=['GET', 'POST'])
def login():
    from app import Admin
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        admin = Admin.query.filter_by(username=username).first()
        if admin and admin.check_password(password):
            session['admin_id'] = admin.id
            return redirect(url_for('main.dashboard'))
        else:
            flash('Invalid username or password')
    return render_template('login.html')

@main.route('/logout')
def logout():
    session.pop('admin_id', None)
    return redirect(url_for('main.login'))

@main.route('/admin/dashboard')
@login_required
def dashboard():
    from app import Register
    responses = Register.query.order_by(Register.id.desc()).all()
    
    # Pre-parse extra_data for the template
    for resp in responses:
        if resp.extra_data:
            try:
                resp.parsed_data = json.loads(resp.extra_data)
            except:
                resp.parsed_data = {}
        else:
            resp.parsed_data = {}
            
    # Group by source for separate view if needed, but for now showing all
    return render_template('dashboard.html', responses=responses)