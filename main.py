from kivy.app import App

from ui import Root


class TextingCoachApp(App):
    def build(self):
        return Root()


if __name__ == "__main__":
    TextingCoachApp().run()
