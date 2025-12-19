from threading import Thread

from kivy.clock import Clock
from kivy.metrics import dp
from kivy.uix.boxlayout import BoxLayout
from kivy.uix.textinput import TextInput
from kivy.uix.spinner import Spinner
from kivy.uix.button import Button
from kivy.uix.label import Label
from kivy.uix.scrollview import ScrollView

from ai import generate_reply


def make_scrollview(size_hint_y: float):
    """ScrollView with visible scrollbar."""
    sv = ScrollView(
        size_hint=(1, size_hint_y),
        scroll_type=["bars", "content"],   # bars visible + scroll by content
        bar_width=dp(10),                  # thickness
        bar_color=(0.2, 0.8, 0.2, 0.9),     # active bar color (RGBA)
        bar_inactive_color=(0.2, 0.8, 0.2, 0.35)  # inactive bar color
    )
    return sv


class Root(BoxLayout):
    def __init__(self, **kwargs):
        super().__init__(orientation="vertical", spacing=dp(8), padding=dp(12), **kwargs)

        # ===== INPUT (ScrollView + TextInput) =====
        self.input_scroll = make_scrollview(size_hint_y=0.42)

        self.context = TextInput(
            hint_text="Paste the chat here...",
            multiline=True,
            font_size=dp(15),
            size_hint_y=1.5
        )
        # Let TextInput grow with its content so ScrollView can scroll it
        self.context.bind(minimum_height=self.context.setter("height"))

        self.input_scroll.add_widget(self.context)
        self.add_widget(self.input_scroll)

        # ===== CONTROLS (make spinners smaller) =====
        controls = BoxLayout(orientation="horizontal", spacing=dp(8), size_hint_y=None, height=dp(36))

        self.role = Spinner(text="neutral", values=("boy", "girl", "neutral"))
        self.tone = Spinner(text="calm", values=("calm", "cute", "funny", "flirty", "confident"))
        self.goal = Spinner(text="continue chat", values=("continue chat", "ask out", "apologize"))

        for w in (self.role, self.tone, self.goal):
            w.size_hint_y = None
            w.height = dp(36)
            w.font_size = dp(14)

        controls.add_widget(self.role)
        controls.add_widget(self.tone)
        controls.add_widget(self.goal)
        self.add_widget(controls)

        # ===== BUTTON (smaller) =====
        self.btn = Button(
            text="Help me reply",
            size_hint_y=None,
            height=dp(34),
            font_size=dp(14)
        )
        self.btn.bind(on_press=self.on_help)
        self.add_widget(self.btn)

        # ===== OUTPUT (ScrollView + Label) =====
        self.output_scroll = make_scrollview(size_hint_y=0.50)

        self.output_label = Label(
            text="",
            font_size=dp(18),
            halign="left",
            valign="top",
            size_hint_y=None
        )
        self.output_label.bind(width=self._set_label_text_width)
        self.output_label.bind(texture_size=self._update_label_height)

        self.output_scroll.add_widget(self.output_label)
        self.add_widget(self.output_scroll)

    # --- Output label helpers ---
    def _set_label_text_width(self, *_):
        # wrap text to the label width
        self.output_label.text_size = (self.output_label.width, None)

    def _update_label_height(self, *_):
        # label height becomes its text height so scroll works
        self.output_label.height = self.output_label.texture_size[1]

    # --- AI ---
    def on_help(self, _):
        context = (self.context.text or "").strip()
        if not context:
            self.output_label.text = "Paste some chat text first dYT,"
            return

        self.btn.disabled = True
        self.btn.text = "Thinking..."
        self.output_label.text = "Generating suggestions..."

        Thread(
            target=self._run_ai,
            args=(context, self.role.text, self.tone.text, self.goal.text),
            daemon=True
        ).start()

    def _run_ai(self, context: str, role: str, tone: str, goal: str):
        try:
            text = generate_reply(context, role, tone, goal)
        except Exception as e:
            text = f"AI error: {e}"

        Clock.schedule_once(lambda dt: self._update_ui(text))

    def _update_ui(self, text: str):
        self.output_label.text = text
        self.btn.disabled = False
        self.btn.text = "Help me reply"
