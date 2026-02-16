from kivy.app import App

from ui import Root


class ChatFluxApp(App):
    def build(self):
        return Root()


if __name__ == "__main__":
    ChatFluxApp().run()
