from django.apps import AppConfig


class AccountsConfig(AppConfig):
    name = 'accounts'

    def ready(self):
        try:
            from ADMS import scheduler
            scheduler.start()
        except ImportError:
            pass
