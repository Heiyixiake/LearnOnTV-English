"""Button platform for the LearnOnTV integration."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .client import LearnOnTVClientError
from .const import DOMAIN
from .coordinator import LearnOnTVCoordinator
from .sensor import build_device_info


@dataclass(frozen=True, kw_only=True)
class LearnOnTVButtonEntityDescription(ButtonEntityDescription):
    """Describes a LearnOnTV remote control button."""

    action: str
    minutes: int = 0


BUTTONS: tuple[LearnOnTVButtonEntityDescription, ...] = (
    LearnOnTVButtonEntityDescription(
        key="unlock_30m",
        translation_key="unlock_30m",
        icon="mdi:lock-open-outline",
        action="unlock",
        minutes=30,
    ),
    LearnOnTVButtonEntityDescription(
        key="lock_now",
        translation_key="lock_now",
        icon="mdi:lock-outline",
        action="lock",
        minutes=0,
    ),
    LearnOnTVButtonEntityDescription(
        key="cancel_override",
        translation_key="cancel_override",
        icon="mdi:restore",
        action="cancel",
        minutes=0,
    ),
    LearnOnTVButtonEntityDescription(
        key="credit_add_10m",
        translation_key="credit_add_10m",
        icon="mdi:clock-plus-outline",
        action="credit",
        minutes=10,
    ),
    LearnOnTVButtonEntityDescription(
        key="credit_sub_10m",
        translation_key="credit_sub_10m",
        icon="mdi:clock-minus-outline",
        action="credit",
        minutes=-10,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up LearnOnTV control buttons."""
    coordinator: LearnOnTVCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        LearnOnTVButton(coordinator, entry, description)
        for description in BUTTONS
    )


class LearnOnTVButton(CoordinatorEntity[LearnOnTVCoordinator], ButtonEntity):
    """A button that triggers a POST /api/remote control action."""

    _attr_has_entity_name = True
    entity_description: LearnOnTVButtonEntityDescription

    def __init__(
        self,
        coordinator: LearnOnTVCoordinator,
        entry: ConfigEntry,
        description: LearnOnTVButtonEntityDescription,
    ) -> None:
        """Initialise the control button."""
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = build_device_info(coordinator, entry)

    async def async_press(self) -> None:
        """Send the remote action to LearnOnTV."""
        try:
            await self.coordinator.async_remote(
                self.entity_description.action,
                self.entity_description.minutes,
            )
        except LearnOnTVClientError as err:
            raise HomeAssistantError(str(err)) from err
